<script setup lang="ts">
import type { CatalogPrice } from '#shared/catalog'
import { catalogPriceLabel } from '#shared/catalog'
import { DEVICE_TABS, APPLE_SUB_TABS, IPHONE_MODELS, CATEGORY_LABELS } from '~/config/devices'
import { HOMEPAGE_TABS, homepagePriceRows } from '~/config/homepage-prices'

const props = defineProps<{
  catalogPrices?: CatalogPrice[]
  serviceSlug?: string
  showAll?: boolean
  showFeatured?: boolean
}>()

const route = useRoute()
const router = useRouter()

const SLUG_TO_TAB: Record<string, string> = {
  'remont-noutbukov': 'notebook',
  'remont-kompyuterov': 'pc',
  'remont-smartfonov': 'smartphone',
  'remont-planshetov': 'tablet',
  'remont-monoblokov': 'monoblock',
  'remont-iphone': 'apple',
  'remont-ipad': 'apple',
  'remont-imac': 'apple',
  'ustanovka-po': 'software',
  'dopolnitelnye-uslugi': 'additional',
  'chistka-noutbuka': 'notebook',
}

const appleSubTab = ref('iPhone')

const defaultTab = computed(() => {
  const device = String(route.query.device || '')
  if (['iphone', 'ipad', 'macbook', 'imac'].includes(device)) return 'apple'
  if (['smartphone', 'tablet', 'software', 'notebook', 'pc', 'monoblock', 'additional'].includes(device)) return device
  return (props.serviceSlug && SLUG_TO_TAB[props.serviceSlug]) || 'smartphone'
})

const iphoneModel = ref('')
const searchQuery = ref(props.showAll ? String(route.query.q || '') : '')

watch(searchQuery, (value) => {
  if (!props.showAll) return
  const query = { ...route.query }
  if (value.trim()) query.q = value.trim()
  else delete query.q
  router.replace({ query })
})

const activeTab = ref('notebook')
watch(defaultTab, (v) => { activeTab.value = v }, { immediate: true })
watch(activeTab, (v) => { if (v !== 'apple') appleSubTab.value = 'iPhone' })
watch(appleSubTab, () => { iphoneModel.value = '' })

if (route.query.device === 'iphone' || props.serviceSlug === 'remont-iphone') {
  appleSubTab.value = 'iPhone'
} else if (route.query.device === 'ipad' || props.serviceSlug === 'remont-ipad') {
  appleSubTab.value = 'iPad'
} else if (route.query.device === 'macbook') {
  appleSubTab.value = 'MacBook'
} else if (route.query.device === 'imac' || props.serviceSlug === 'remont-imac') {
  appleSubTab.value = 'iMac'
}
const items = computed(() => props.catalogPrices || [])
const visibleDeviceTabs = computed(() => {
  const categories = new Set(items.value.map((item) => item.category_name))
  const source = props.showAll ? DEVICE_TABS : HOMEPAGE_TABS
  return source.filter((tab) => tab.categories.some((category) => categories.has(category)))
})

const expandedGroups = ref<Set<string>>(new Set())

function toggleGroup(g: string) {
  const next = new Set(expandedGroups.value)
  if (next.has(g)) next.delete(g)
  else next.add(g)
  expandedGroups.value = next
}

function itemLabel(item: CatalogPrice) {
  return item.name
}

function splitPrice(label: string) {
  const text = String(label || '').trim()
  if (/после диагностики/i.test(text)) return { from: '', amount: '', after: true }
  const match = text.match(/^(от)\s+(.+)$/i)
  if (match) return { from: 'от', amount: match[2], after: false }
  return { from: '', amount: text, after: false }
}

const activeCategories = computed(() => {
  if (activeTab.value === 'apple') {
    return [appleSubTab.value]
  }
  return DEVICE_TABS.find((t) => t.id === activeTab.value)?.categories || []
})

const activeItems = computed(() => {
  const base = items.value.filter((p) => activeCategories.value.includes(p.category_name))
  if (activeTab.value === 'apple' && appleSubTab.value === 'iPhone' && props.showAll && iphoneModel.value) {
    const model = IPHONE_MODELS.find((m) => m.id === iphoneModel.value)
    if (model) {
      return base.filter((item) => {
        const mr = (item as any).modelRange || ''
        return !mr || mr === model.suffix
      })
    }
  }
  return base
})

const filteredItems = computed(() => {
  const query = searchQuery.value.trim().toLocaleLowerCase('ru-RU')
  if (!query) return activeItems.value
  return activeItems.value.filter((item) =>
    [item.name, item.group, item.modelRange].some((value) => String(value || '').toLocaleLowerCase('ru-RU').includes(query)),
  )
})

const featuredItems = computed(() => filteredItems.value)

const compactRows = computed(() => homepagePriceRows(activeItems.value, activeTab.value, appleSubTab.value))

const groupedByGroup = computed(() => {
  const map = new Map<string, CatalogPrice[]>()
  for (const item of featuredItems.value) {
    const g = item.group || ''
    if (!map.has(g)) map.set(g, [])
    map.get(g)!.push(item)
  }
  return map
})

watch(groupedByGroup, (groups) => {
  const names = [...groups.keys()]
  expandedGroups.value = props.showAll
    ? new Set(names)
    : new Set(names.filter(Boolean).slice(0, 1))
}, { immediate: true })

const duplicateNames = computed(() => {
  const counts = new Map<string, number>()
  for (const item of featuredItems.value) {
    counts.set(item.name, (counts.get(item.name) || 0) + 1)
  }
  return counts
})


</script>

<template>
  <section class="price" id="price">
    <div class="wrap">
      <p class="ol"><span class="dot" />Прозрачные цены</p>
      <h2 class="brand-title">Стоимость ремонта</h2>
      <p class="lead">Цена указана за работу. Запчасти оплачиваются отдельно.<br />Итоговую стоимость согласуем заранее.</p>

      <template v-if="showAll">
        <div class="tabs">
          <button
            v-for="tab in visibleDeviceTabs"
            :key="tab.id"
            type="button"
            :class="{ active: activeTab === tab.id, minor: tab.id === 'additional' }"
            :aria-pressed="activeTab === tab.id"
            @click="activeTab = tab.id"
          >{{ tab.label }}</button>
        </div>
        <div class="price-search">
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Найти услугу или ремонт"
            aria-label="Поиск по прайсу"
          />
          <button v-if="searchQuery" type="button" @click="searchQuery = ''">Сбросить</button>
          <span aria-live="polite">{{ featuredItems.length }} услуг</span>
        </div>
        <div v-if="activeTab === 'apple'" class="tabs sub-tabs">
          <button
            v-for="sub in APPLE_SUB_TABS"
            :key="sub.id"
            type="button"
            :class="{ active: appleSubTab === sub.id }"
            :aria-pressed="appleSubTab === sub.id"
            @click="appleSubTab = sub.id"
          >{{ sub.label }}</button>
        </div>

        <template v-if="activeTab === 'apple' && appleSubTab === 'iPhone'">
          <div class="model-select">
            <span class="model-label">Выберите модель:</span>
            <div class="model-grid">
              <button
                v-for="m in IPHONE_MODELS"
                :key="m.id"
                type="button"
                :class="{ active: iphoneModel === m.id }"
                :aria-pressed="iphoneModel === m.id"
                @click="iphoneModel = m.id"
              >{{ m.label }}</button>
            </div>
          </div>
          <div v-if="iphoneModel && featuredItems.length" class="table">
            <h3>{{ IPHONE_MODELS.find((m) => m.id === iphoneModel)?.label }}</h3>
            <ul>
              <li v-for="item in featuredItems" :key="item.key || item.name">
                <span>
                  {{ itemLabel(item) }}
                  <small v-if="item.modelRange" class="cat-hint">{{ item.modelRange }}</small>
                </span>
                <span class="cost">
                  <small v-if="splitPrice(catalogPriceLabel(item)).after" class="after-badge">после диагностики</small>
                  <template v-else>
                    <span v-if="splitPrice(catalogPriceLabel(item)).from" class="from">{{ splitPrice(catalogPriceLabel(item)).from }}</span>
                    <b :class="{ free: item.price_type === 'free' }">{{ splitPrice(catalogPriceLabel(item)).amount }}</b>
                  </template>
                </span>
              </li>
            </ul>
          </div>
          <div v-else-if="iphoneModel" class="table-empty">
            <p>По вашему запросу услуги не найдены</p>
          </div>
          <div v-else class="table-empty">
            <p>Выберите модель выше, чтобы увидеть стоимость работ</p>
          </div>
          <p class="model-hint">Не знаете точную модель? Укажите её в заявке или опишите устройство — поможем определить модель и предварительную стоимость.</p>
        </template>

        <template v-else>
          <div v-if="featuredItems.length" class="table">
            <h3>{{ activeTab === 'apple' ? appleSubTab : DEVICE_TABS.find((t) => t.id === activeTab)?.label }}</h3>
            <template v-for="[groupName, groupItems] in groupedByGroup" :key="groupName">
              <div class="group-section" :class="{ collapsed: !expandedGroups.has(groupName) }">
                <button
                  class="group-toggle"
                  type="button"
                  :aria-expanded="expandedGroups.has(groupName)"
                  @click="toggleGroup(groupName)"
                >
                  <span>{{ groupName || 'Другое' }}</span>
                  <span class="group-count">{{ groupItems.length }}</span>
                  <svg class="group-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
                </button>
                <ul v-show="expandedGroups.has(groupName)">
                  <li v-for="item in groupItems" :key="item.key || `${item.name}-${item.modelRange}`">
                    <span>
                      {{ itemLabel(item) }}
                      <small v-if="item.modelRange" class="cat-hint">{{ item.modelRange }}</small>
                      <small v-else-if="duplicateNames.get(item.name) > 1" class="cat-hint">{{ CATEGORY_LABELS[item.category_name] || item.category_name }}</small>
                    </span>
                    <span class="cost">
                      <small v-if="splitPrice(catalogPriceLabel(item)).after" class="after-badge">после диагностики</small>
                      <template v-else>
                        <span v-if="splitPrice(catalogPriceLabel(item)).from" class="from">{{ splitPrice(catalogPriceLabel(item)).from }}</span>
                        <b :class="{ free: item.price_type === 'free' }">{{ splitPrice(catalogPriceLabel(item)).amount }}</b>
                      </template>
                    </span>
                  </li>
                </ul>
              </div>
            </template>
          </div>
          <div v-else class="table-empty">
            <p>По вашему запросу услуги не найдены</p>
          </div>
        </template>
      </template>
      <template v-else>
        <div class="tabs">
          <button
            v-for="tab in visibleDeviceTabs"
            :key="tab.id"
            type="button"
            :class="{ active: activeTab === tab.id }"
            :aria-pressed="activeTab === tab.id"
            @click="activeTab = tab.id"
          >{{ tab.label }}</button>
        </div>
        <div v-if="activeTab === 'apple'" class="tabs sub-tabs">
          <button
            v-for="sub in APPLE_SUB_TABS"
            :key="sub.id"
            type="button"
            :class="{ active: appleSubTab === sub.id }"
            :aria-pressed="appleSubTab === sub.id"
            @click="appleSubTab = sub.id"
          >{{ sub.label }}</button>
        </div>
        <div class="table">
          <h3>{{ activeTab === 'apple' ? appleSubTab : visibleDeviceTabs.find((t) => t.id === activeTab)?.label }}</h3>
          <ul>
            <li v-for="row in compactRows" :key="row.key">
              <span>{{ row.label }}</span>
              <span class="cost">
                <small v-if="row.afterDiagnosis" class="after-badge">после диагностики</small>
                <template v-else>
                  <span v-if="splitPrice(row.priceLabel).from" class="from">{{ splitPrice(row.priceLabel).from }}</span>
                  <b>{{ splitPrice(row.priceLabel).amount }}</b>
                </template>
              </span>
            </li>
          </ul>
        </div>
        <NuxtLink v-if="activeTab === 'apple' && appleSubTab === 'iPhone'" to="/prices?device=iphone" class="model-cta">
          Цены для моей модели →
        </NuxtLink>
      </template>

      <div class="foot">
        <p class="note">
          Диагностика — 0&nbsp;₽ при ремонте. При отказе — 1&nbsp;500&nbsp;₽, если для категории не указан другой тариф.
        </p>
        <NuxtLink v-if="!showAll" to="/prices" class="all-link">
          Смотреть все цены →
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<style scoped>
.price {
  padding: 80px 0;
  background: #f6f6f6;
}
.wrap {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 48px;
}
.ol {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--brand);
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  margin-bottom: 12px;
  font-size: 12px;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--brand);
}
.brand-title {
  font-size: clamp(36px, 6vw, 56px);
  margin-bottom: 12px;
  line-height: 1.05;
  letter-spacing: -0.03em;
}
.re { color: var(--brand); }
.lead {
  color: var(--dim);
  margin-bottom: 36px;
  max-width: 560px;
}
.section-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--dim);
  margin: 8px 0 8px;
}
.tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}
.tabs button {
  border: 1px solid var(--border);
  background: #fff;
  border-radius: 999px;
  padding: 7px 14px;
  min-height: 34px;
  font-size: 13px;
  font-weight: 500;
  color: #555;
  cursor: pointer;
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;
}
.tabs button.active {
  padding: 8px 16px;
  min-height: 38px;
  font-weight: 700;
  background: var(--brand);
  color: #fff;
  border-color: var(--brand);
}
.tabs button:hover:not(.active) {
  border-color: #ccc;
  color: #111;
}
.tabs button.minor {
  color: var(--dim);
  font-weight: 600;
}
.price-search {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 0 0 20px;
}
.price-search input {
  flex: 1;
  min-width: 180px;
  padding: 11px 14px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: #fff;
  font-size: 14px;
}
.price-search button {
  border: 0;
  background: transparent;
  color: var(--brand);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  white-space: nowrap;
}
.price-search span {
  color: var(--dim);
  font-size: 13px;
  white-space: nowrap;
}
.sub-tabs {
  margin-bottom: 16px;
  padding-left: 8px;
  border-left: 3px solid var(--brand);
}
.sub-tabs button {
  padding: 6px 14px;
  font-size: 13px;
}
.model-select {
  margin-bottom: 16px;
}
.model-label {
  display: block;
  font-size: 13px;
  font-weight: 700;
  color: var(--dim);
  margin-bottom: 10px;
}
.model-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.model-grid button {
  border: 1px solid var(--border);
  background: #fff;
  border-radius: 8px;
  padding: 8px 14px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: color 0.2s, background-color 0.2s, border-color 0.2s;
}
.model-grid button.active,
.model-grid button:hover {
  background: var(--brand);
  color: #fff;
  border-color: var(--brand);
}
.table-empty {
  background: #fff;
  border-radius: 14px;
  padding: 40px 20px;
  border: 1px solid var(--border);
  text-align: center;
  color: var(--dim);
  font-size: 14px;
  margin-bottom: 16px;
}
.model-hint {
  font-size: 13px;
  color: var(--dim);
  line-height: 1.6;
  margin-top: 8px;
}
.model-cta {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 16px;
  font-size: 14px;
  font-weight: 700;
  color: var(--brand);
  text-decoration: none;
  transition: opacity 0.2s;
}
.model-cta:hover {
  opacity: 0.8;
}
.table {
  background: #fff;
  border-radius: 16px;
  padding: 18px 22px 10px;
  border: 1px solid var(--border);
  margin-bottom: 12px;
}
.table h3 {
  font-size: 15px;
  font-weight: 600;
  color: #888;
  letter-spacing: 0.01em;
  margin-bottom: 6px;
}
.group-label {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--brand);
  margin: 16px 0 6px;
  padding: 4px 0;
  border-bottom: 1px solid var(--border);
}
.service-label {
  font-size: 13px;
  font-weight: 800;
  color: #111;
  margin: 20px 0 4px;
  padding: 6px 0;
  border-bottom: 2px solid var(--brand);
}
.group-label:first-child {
  margin-top: 0;
}
.group-section {
  margin-bottom: 2px;
}
.group-toggle {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 10px 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--brand);
  background: none;
  border: none;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  text-align: left;
  transition: color 0.15s;
}
.group-toggle:hover {
  color: #e04410;
}
.group-count {
  font-size: 10px;
  font-weight: 600;
  background: var(--soft);
  color: var(--dim);
  padding: 1px 6px;
  border-radius: 10px;
}
.group-chevron {
  width: 14px;
  height: 14px;
  margin-left: auto;
  transition: transform 0.2s;
  flex-shrink: 0;
}
.group-section:not(.collapsed) .group-chevron {
  transform: rotate(180deg);
}
.group-section.collapsed .group-toggle {
  border-bottom-color: transparent;
}
.table li {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  list-style: none;
  min-height: 50px;
  padding: 0;
  border-bottom: 1px solid #eee;
  font-size: 15px;
}
.table li:last-child {
  border-bottom: 0;
}
.cost {
  display: inline-flex;
  align-items: baseline;
  justify-content: flex-end;
  gap: 6px;
  min-width: 7.5em;
  text-align: right;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}
.from {
  color: #999;
  font-size: 13px;
  font-weight: 500;
}
.table b {
  color: var(--brand);
  white-space: nowrap;
  font-weight: 700;
}
.table b.free {
  background: rgba(34, 197, 94, 0.1);
  color: #22c55e;
  padding: 2px 10px;
  border-radius: 100px;
  font-size: 12px;
}
.after-badge {
  display: inline-flex;
  align-items: center;
  min-height: 24px;
  padding: 0 10px;
  border-radius: 999px;
  background: #f3f3f3;
  color: #666;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}
.cat-hint {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  color: var(--dim);
  background: rgba(255,133,98,0.08);
  border-radius: 4px;
  padding: 1px 6px;
  margin-left: 6px;
  vertical-align: middle;
  line-height: 1.4;
}
.foot {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px 24px;
  margin-top: 14px;
}
.note {
  margin: 0;
  max-width: 520px;
  font-size: 13px;
  color: #555;
  line-height: 1.55;
}
.all-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 0 auto;
  font-size: 14px;
  font-weight: 700;
  color: var(--brand);
  text-decoration: none;
  white-space: nowrap;
}
.all-link:hover {
  opacity: 0.8;
}
.all-link svg {
  width: 16px;
  height: 16px;
}
@media (max-width: 980px) {
  .price-search { align-items: stretch; flex-wrap: wrap; }
  .price-search input { flex-basis: 100%; }
  .price-search span { margin-left: auto; }
}
@media (max-width: 580px) {
  .price { padding: 48px 0; }
  .wrap { padding: 0 16px; }
  .tabs {
    display: flex;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    gap: 6px;
    padding-bottom: 4px;
    margin-bottom: 16px;
  }
  .tabs::-webkit-scrollbar { display: none; }
  .tabs button {
    white-space: nowrap;
    flex-shrink: 0;
    padding: 8px 14px;
    font-size: 12px;
  }
  .table li { font-size: 14px; min-height: 46px; }
  .table b { font-size: 14px; }
  .foot { flex-direction: column; align-items: stretch; }
  .all-link { margin-left: 0; }
  .model-grid button { padding: 6px 10px; font-size: 12px; }
}
</style>
