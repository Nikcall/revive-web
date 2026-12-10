<script setup lang="ts">
import type { CatalogPrice } from '#shared/catalog'
import { catalogPriceLabel } from '#shared/catalog'
import { PRICE_CHIPS, DEVICE_TABS, IPHONE_MODELS, CATEGORY_LABELS } from '~/config/devices'

const props = withDefaults(defineProps<{
  items: CatalogPrice[]
  layout?: 'page' | 'service'
  initialChip?: string
}>(), {
  layout: 'page',
})

const route = useRoute()
const router = useRouter()
const { apply: applyQuizLead } = useQuizLead()

const chipFromQuery = computed(() => String(route.query.device || props.initialChip || ''))
const activeChip = ref(chipFromQuery.value || 'smartphone')
const searchQuery = ref(props.layout === 'page' ? String(route.query.q || '') : '')
const activeGroup = ref('')
const serviceOpenGroup = ref('')
const iphoneModel = ref('')

watch(chipFromQuery, (value) => {
  if (!value) return
  activeChip.value = value
  iphoneModel.value = ''
  if (props.layout === 'page' && import.meta.client) {
    nextTick(() => applyDeviceToOrder())
  }
})

watch([activeChip, searchQuery], () => {
  activeGroup.value = ''
  if (props.layout !== 'page') return
  const query = { ...route.query }
  if (activeChip.value) query.device = activeChip.value
  if (searchQuery.value.trim()) query.q = searchQuery.value.trim()
  else delete query.q
  router.replace({ query })
})

const chipMeta = computed(() => PRICE_CHIPS.find((item) => item.id === activeChip.value) || PRICE_CHIPS[0])

const selectedDeviceLabel = computed(() => {
  const chip = PRICE_CHIPS.find((item) => item.id === activeChip.value)
  if (chip) return chip.label
  if (props.layout === 'service') {
    const category = props.items.find((item) => item.category_name)?.category_name || ''
    if (category) return CATEGORY_LABELS[category] || category
  }
  return chipMeta.value.label
})

const categoryItems = computed(() => {
  if (props.layout === 'service') return props.items
  const chip = chipMeta.value
  if (chip.tab === 'apple' && 'sub' in chip && chip.sub) {
    return props.items.filter((item) => item.category_name === chip.sub)
  }
  const tab = DEVICE_TABS.find((item) => item.id === chip.tab)
  const cats = tab?.categories || []
  return props.items.filter((item) => cats.includes(item.category_name))
})

const selectedDeviceCategory = computed(() => {
  const chip = chipMeta.value
  if (chip.tab === 'apple' && 'sub' in chip && chip.sub) return chip.sub
  return categoryItems.value[0]?.category_name || ''
})

const filteredItems = computed(() => {
  let list = categoryItems.value
  if (chipMeta.value.id === 'iphone' && iphoneModel.value) {
    const model = IPHONE_MODELS.find((item) => item.id === iphoneModel.value)
    if (model) list = list.filter((item) => !item.modelRange || item.modelRange === model.suffix)
  }
  const query = searchQuery.value.trim().toLocaleLowerCase('ru-RU')
  if (query) {
    list = list.filter((item) =>
      [item.name, item.group, item.modelRange].some((value) => String(value || '').toLocaleLowerCase('ru-RU').includes(query)),
    )
  }
  return list
})

const visibleItems = computed(() => {
  if (!activeGroup.value || props.layout === 'service') return filteredItems.value
  return filteredItems.value.filter((item) => (item.group || 'Другое') === activeGroup.value)
})

const serviceGroups = computed(() => {
  const map = new Map<string, CatalogPrice[]>()
  for (const item of filteredItems.value) {
    const name = item.group || 'Другое'
    if (!map.has(name)) map.set(name, [])
    map.get(name)!.push(item)
  }
  return [...map.entries()].map(([name, rows]) => ({ name, count: rows.length, rows }))
})

// Закрытая группа остаётся в HTML. Скрывает её только класс, не v-if.
const serviceAccordion = computed(() => props.layout === 'service' && serviceGroups.value.length > 1)

const preferredServiceGroup = computed(() => {
  const names = serviceGroups.value.map((group) => group.name)
  return names.find((name) => name === 'Диагностика') || names[0] || ''
})

watch(preferredServiceGroup, (name) => {
  if (props.layout === 'service') serviceOpenGroup.value = name
}, { immediate: true })

const groups = computed(() => {
  const map = new Map<string, number>()
  const source = searchQuery.value.trim() ? visibleItems.value : categoryItems.value
  for (const item of source) {
    const name = item.group || 'Другое'
    map.set(name, (map.get(name) || 0) + 1)
  }
  return [...map.entries()].map(([name, count]) => ({ name, count }))
})

const grouped = computed(() => {
  const map = new Map<string, CatalogPrice[]>()
  for (const item of visibleItems.value) {
    const name = item.group || 'Другое'
    if (!map.has(name)) map.set(name, [])
    map.get(name)!.push(item)
  }
  return [...map.entries()]
})

function servicesCountLabel(count: number) {
  const mod10 = count % 10
  const mod100 = count % 100
  const word = mod10 === 1 && mod100 !== 11
    ? 'услуга'
    : mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)
      ? 'услуги'
      : 'услуг'
  return `${count} ${word}`
}

function selectChip(id: string) {
  activeChip.value = id
  iphoneModel.value = ''
  nextTick(() => applyDeviceToOrder())
}

function applyDeviceToOrder() {
  if (props.layout !== 'page' || !selectedDeviceCategory.value) return
  const selection = {
    device: selectedDeviceCategory.value,
    deviceId: activeChip.value,
    serviceName: '',
    serviceKey: '',
    problem: '',
    problemId: '',
    priceLabel: '',
  }
  applyQuizLead(selection)
  if (import.meta.client) {
    window.dispatchEvent(new CustomEvent('quiz:select', { detail: selection }))
  }
}

function selectServiceForOrder(item: CatalogPrice) {
  const selection = {
    device: item.category_name,
    deviceId: activeChip.value,
    service: item.name,
    serviceName: item.name,
    serviceKey: item.key,
    problem: '',
    problemId: '',
    priceLabel: catalogPriceLabel(item),
  }
  applyQuizLead(selection)
  if (import.meta.client) {
    window.dispatchEvent(new CustomEvent('quiz:select', { detail: selection }))
  }
}

onMounted(() => {
  if (props.layout === 'page') applyDeviceToOrder()
})

function selectGroup(name: string) {
  activeGroup.value = activeGroup.value === name ? '' : name
}

function toggleServiceGroup(name: string) {
  serviceOpenGroup.value = serviceOpenGroup.value === name ? '' : name
}
</script>

<template>
  <section class="catalog" :class="layout">
    <div :class="layout === 'page' ? 'wrap' : 'inner'">
      <div v-if="layout === 'page'" class="catalog-heading">
        <div>
          <p class="catalog-kicker">Прайс-лист</p>
          <h2>Выберите устройство</h2>
        </div>
        <p>Покажем подходящие услуги и ориентировочную стоимость работ.</p>
      </div>

      <div v-if="layout === 'page'" class="chips" role="tablist" aria-label="Устройства">
        <button
          v-for="chip in PRICE_CHIPS"
          :key="chip.id"
          type="button"
          class="chip"
          :class="{ active: activeChip === chip.id }"
          :aria-selected="activeChip === chip.id"
          :tabindex="activeChip === chip.id ? 0 : -1"
          role="tab"
          @click="selectChip(chip.id)"
        >
          <span class="chip-visual">
            <img v-if="chip.image" :src="chip.image" alt="" width="120" height="72" />
            <span v-else class="chip-soft">ПО</span>
          </span>
          <strong>{{ chip.label }}</strong>
        </button>
      </div>

      <div v-if="layout === 'page'" class="toolbar">
        <label class="search">
          <span class="sr">Поиск услуги</span>
          <input v-model="searchQuery" type="search" placeholder="Поиск услуги (например, замена экрана iPhone)" />
        </label>
        <select class="device-select" :value="activeChip" @change="selectChip(($event.target as HTMLSelectElement).value)">
          <option v-for="chip in PRICE_CHIPS" :key="chip.id" :value="chip.id">{{ chip.label }}</option>
        </select>
      </div>

      <div v-if="chipMeta.id === 'iphone'" class="models">
        <button type="button" :class="{ active: !iphoneModel }" @click="iphoneModel = ''">Все модели</button>
        <button
          v-for="model in IPHONE_MODELS"
          :key="model.id"
          type="button"
          :class="{ active: iphoneModel === model.id }"
          @click="iphoneModel = model.id"
        >{{ model.label }}</button>
      </div>

      <div class="body">
        <aside v-if="layout === 'page'" class="nav">
          <button type="button" :class="{ active: !activeGroup }" @click="activeGroup = ''">
            Все услуги <span>{{ categoryItems.length }}</span>
          </button>
          <button
            v-for="group in groups"
            :key="group.name"
            type="button"
            :class="{ active: activeGroup === group.name }"
            @click="selectGroup(group.name)"
          >{{ group.name }} <span>{{ group.count }}</span></button>
        </aside>

        <div class="table">
          <div class="table-caption">
            <div>
              <span>Выбрано устройство</span>
              <strong>{{ selectedDeviceLabel }}</strong>
            </div>
            <span>{{ servicesCountLabel(visibleItems.length) }}</span>
          </div>
          <div class="thead">
            <span>Услуга</span>
            <span>Цена</span>
          </div>
          <template v-if="visibleItems.length && serviceAccordion">
            <section v-for="group in serviceGroups" :key="group.name" class="fold">
              <button
                type="button"
                class="fold-head"
                :class="{ open: serviceOpenGroup === group.name }"
                :aria-expanded="serviceOpenGroup === group.name"
                @click="toggleServiceGroup(group.name)"
              >
                <span>{{ group.name }}</span>
                <span class="fold-meta">
                  {{ servicesCountLabel(group.count) }}
                  <span class="fold-chev" aria-hidden="true">›</span>
                </span>
              </button>
              <div class="fold-body" :class="{ open: serviceOpenGroup === group.name }">
                <a
                  v-for="item in group.rows"
                  :key="item.key || `${item.name}-${item.modelRange}`"
                  class="row"
                  :class="{ 'row--long-price': catalogPriceLabel(item).length > 20 }"
                  href="#order"
                  @click="selectServiceForOrder(item)"
                >
                  <span>
                    {{ item.name }}
                    <small v-if="item.modelRange">{{ item.modelRange }}</small>
                  </span>
                  <b>{{ catalogPriceLabel(item) }}</b>
                  <span class="chev" aria-hidden="true">›</span>
                </a>
              </div>
            </section>
          </template>
          <template v-else-if="visibleItems.length">
            <template v-for="[groupName, rows] in grouped" :key="groupName">
              <p v-if="grouped.length > 1 && !activeGroup" class="group-name">{{ groupName }}</p>
              <a
                v-for="item in rows"
                :key="item.key || `${item.name}-${item.modelRange}`"
                class="row"
                :class="{ 'row--long-price': catalogPriceLabel(item).length > 20 }"
                href="#order"
                @click="selectServiceForOrder(item)"
              >
                <span>
                  {{ item.name }}
                  <small v-if="item.modelRange">{{ item.modelRange }}</small>
                </span>
                <b>{{ catalogPriceLabel(item) }}</b>
                <span class="chev" aria-hidden="true">›</span>
              </a>
            </template>
          </template>
          <p v-else class="empty">По этому запросу услуг нет. Опишите задачу — подскажем, что подойдёт.</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.catalog { padding: 12px 0 48px; }
.catalog.page {
  padding: 36px 0 28px;
  background: #f6f6f4;
}
.inner { min-width: 0; }
.catalog-heading {
  display: flex;
  align-items: end;
  justify-content: space-between;
  gap: 32px;
  margin-bottom: 22px;
}
.catalog-heading h2 {
  margin: 4px 0 0;
  font-size: clamp(26px, 3vw, 34px);
  line-height: 1.08;
  letter-spacing: -0.035em;
}
.catalog-heading > p {
  max-width: 420px;
  margin: 0;
  color: #686868;
  font-size: 14px;
  line-height: 1.5;
}
.catalog-kicker {
  margin: 0;
  color: var(--brand);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}
.chips {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 10px;
  padding: 0 0 18px;
}
.chip {
  display: grid;
  grid-template-rows: 74px auto;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  min-width: 0;
  min-height: 116px;
  padding: 9px 8px 12px;
  border: 1px solid #e6e6e3;
  border-radius: 17px;
  background: rgba(255, 255, 255, 0.82);
  font: inherit;
  cursor: pointer;
  color: #333;
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s, background 0.2s;
}
.chip:hover {
  transform: translateY(-2px);
  border-color: #d2d2ce;
}
.chip-visual {
  display: grid;
  place-items: center;
  width: 100%;
  height: 74px;
  overflow: hidden;
}
.chip img {
  width: 100%;
  height: 70px;
  object-fit: contain;
  object-position: center;
}
.chip strong {
  min-width: 0;
  font-size: 12px;
  font-weight: 800;
  line-height: 1.15;
  text-align: center;
}
.chip-soft {
  width: 58px;
  height: 58px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: #111;
  color: #fff;
  font-size: 12px;
  font-weight: 800;
}
.chip.active {
  background: #fff;
  border-color: var(--brand);
  box-shadow: 0 8px 24px rgba(253, 81, 25, 0.12);
  color: #111;
}
.group-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin-bottom: 18px;
  border-bottom: 1px solid var(--border);
}
.group-tabs button {
  border: 0;
  background: none;
  padding: 0 0 12px;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  color: #888;
  cursor: pointer;
  box-shadow: inset 0 -2px 0 transparent;
}
.group-tabs button.active {
  color: #111;
  box-shadow: inset 0 -2px 0 var(--brand);
}
.toolbar {
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;
  margin: 2px 0 14px;
}
.service .toolbar { grid-template-columns: 1fr; }
.search { position: relative; }
.search::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 17px;
  width: 15px;
  height: 15px;
  border: 1.7px solid #8c8c8c;
  border-radius: 50%;
  transform: translateY(-58%);
  pointer-events: none;
}
.search::after {
  content: '';
  position: absolute;
  top: calc(50% + 5px);
  left: 29px;
  width: 6px;
  height: 1.7px;
  background: #8c8c8c;
  transform: rotate(45deg);
  pointer-events: none;
}
.search input,
.device-select {
  width: 100%;
  min-height: 52px;
  padding: 0 16px;
  border: 1px solid #dededb;
  border-radius: 14px;
  background: #fff;
  font: inherit;
  font-size: 14px;
  outline: none;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.search input { padding-left: 46px; }
.search input:focus,
.device-select:focus {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(253, 81, 25, 0.1);
}
.device-select { display: none; }
.models {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 16px;
}
.models button {
  border: 1px solid var(--border);
  background: #fff;
  border-radius: 8px;
  padding: 7px 10px;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.models button.active {
  background: var(--brand);
  color: #fff;
  border-color: var(--brand);
}
.body {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
  align-items: start;
}
.service .body { grid-template-columns: 1fr; }
.nav {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.nav button {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid #dededb;
  border-radius: 999px;
  background: #fff;
  padding: 9px 13px;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  color: #626262;
  cursor: pointer;
  transition: border-color 0.2s, background 0.2s, color 0.2s;
}
.nav button span {
  display: grid;
  place-items: center;
  min-width: 22px;
  height: 22px;
  padding: 0 5px;
  border-radius: 999px;
  background: #f0f0ee;
  color: #8a8a8a;
  font-size: 11px;
}
.nav button.active {
  border-color: #111;
  background: #111;
  color: #fff;
  font-weight: 700;
}
.nav button.active span { background: var(--brand); color: #fff; }
.table {
  background: #fff;
  border: 1px solid #dededb;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 12px 34px rgba(0, 0, 0, 0.035);
}
.table-caption {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 20px 20px 18px;
  border-bottom: 1px solid #ececea;
}
.table-caption div { display: grid; gap: 3px; }
.table-caption div > span {
  color: #8b8b8b;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.table-caption strong {
  font-size: 21px;
  line-height: 1.15;
  letter-spacing: -0.025em;
}
.table-caption > span {
  flex: 0 0 auto;
  padding: 7px 10px;
  border-radius: 999px;
  background: #f2f2ef;
  color: #777;
  font-size: 12px;
  font-weight: 700;
}
.thead,
.row {
  display: grid;
  grid-template-columns: 1fr auto 18px;
  gap: 12px;
  align-items: center;
  padding: 15px 20px;
}
.thead {
  background: #fafaf8;
  font-size: 11px;
  color: #929292;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-bottom: 1px solid var(--border);
}
.row {
  color: inherit;
  border-top: 1px solid var(--border);
  font-size: 15px;
  line-height: 1.35;
  transition: background 0.18s;
}
.row:hover { background: #fff8f5; }
.row small {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  color: #999;
}
.row b { color: #171717; font-size: 15px; white-space: nowrap; }
.chev { color: var(--brand); font-size: 20px; }
.group-name {
  margin: 0;
  padding: 14px 20px 8px;
  background: #fafaf8;
  font-size: 11px;
  font-weight: 800;
  color: #858585;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}
.fold-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  padding: 14px 20px;
  border: 0;
  border-top: 1px solid var(--border);
  background: #fafaf8;
  color: #3a3a3a;
  font: inherit;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.04em;
  text-align: left;
  text-transform: uppercase;
  cursor: pointer;
}
.fold-head.open { color: #111; background: #fff; }
.fold-meta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #888;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0;
  text-transform: none;
}
.fold-chev {
  display: inline-block;
  color: var(--brand);
  font-size: 18px;
  line-height: 1;
}
.fold-head.open .fold-chev { transform: rotate(90deg); }
.fold-body:not(.open) { display: none; }
.empty {
  padding: 36px 18px;
  text-align: center;
  color: #888;
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
}
@media (max-width: 980px) {
  .chips {
    display: flex;
    overflow-x: auto;
    padding-bottom: 16px;
    scroll-snap-type: x proximity;
    scrollbar-width: none;
  }
  .chips::-webkit-scrollbar { display: none; }
  .chip { flex: 0 0 124px; scroll-snap-align: start; }
}
@media (max-width: 700px) {
  .catalog.page { padding: 30px 0 22px; }
  .catalog-heading { align-items: start; flex-direction: column; gap: 8px; }
  .catalog-heading > p { font-size: 13px; }
  .chips { margin-right: -16px; }
  .device-select { display: block; }
  .toolbar { gap: 8px; }
  .nav {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin-right: -16px;
    padding-right: 16px;
    scrollbar-width: none;
  }
  .nav::-webkit-scrollbar { display: none; }
  .nav button { flex: 0 0 auto; }
  .table-caption { padding: 17px 16px 15px; }
  .table-caption strong { font-size: 19px; }
  .thead,
  .row { padding: 14px 16px; }
  .thead { display: none; }
  .row { grid-template-columns: minmax(0, 1fr) auto 14px; font-size: 14px; }
  .row b { font-size: 14px; }
  .row--long-price {
    grid-template-columns: minmax(0, 1fr) 14px;
    grid-template-rows: auto auto;
    row-gap: 4px;
  }
  .row--long-price > span:first-child { grid-column: 1; grid-row: 1; }
  .row--long-price > b {
    grid-column: 1;
    grid-row: 2;
    justify-self: start;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .row--long-price > .chev { grid-column: 2; grid-row: 1 / span 2; }
  .group-name { padding: 13px 16px 7px; }
  .fold-head { padding: 13px 16px; }
}
</style>
