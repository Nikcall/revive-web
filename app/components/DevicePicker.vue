<script setup lang="ts">
import { catalogPriceLabel, type CatalogPrice } from '#shared/catalog'
import {
  DEVICE_MAP,
  IPHONE_MODELS,
  IPAD_GROUPS,
  devicesByIds,
} from '~/config/devices'
import { iconSvg } from '~/config/icons'
import { QUIZ_PROBLEMS, matchProblemItems, type QuizProblem } from '~/config/quiz-problems'

const props = defineProps<{
  catalogPrices?: CatalogPrice[]
}>()

const moreDevices = devicesByIds(['iphone', 'ipad', 'macbook', 'imac', 'monoblock', 'software', 'additional'])
const items = computed(() => props.catalogPrices || [])
const { apply: applyQuizLead } = useQuizLead()
const { reachGoal } = useAnalytics()

type Stage = 'device' | 'problem' | 'model' | 'offer'

const selectedDevice = ref('')
const selectedProblem = ref('')
const selectedModel = ref('')
const selectedIpadLine = ref('')
const selectedService = ref('')
const stage = ref<Stage>('device')

const selectedDeviceInfo = computed(() => DEVICE_MAP.find((d) => d.id === selectedDevice.value))
const categoryForDevice = computed(() => selectedDeviceInfo.value?.crm || '')
const categoryItems = computed(() => items.value.filter((item) => item.category_name === categoryForDevice.value))
const problems = computed(() => QUIZ_PROBLEMS[selectedDevice.value] || QUIZ_PROBLEMS.smartphone)
const currentProblem = computed(() => problems.value.find((item) => item.id === selectedProblem.value) || null)
const isUnknown = computed(() => Boolean(currentProblem.value?.unknown))

const matchedItems = computed(() => {
  if (!currentProblem.value || isUnknown.value) return []
  let list = matchProblemItems(categoryItems.value, currentProblem.value)
  if (selectedDevice.value === 'iphone' && selectedModel.value) {
    const model = IPHONE_MODELS.find((item) => item.id === selectedModel.value)
    if (model) list = list.filter((item) => !item.modelRange || item.modelRange === model.suffix)
  }
  if (selectedDevice.value === 'ipad' && selectedIpadLine.value) {
    const line = IPAD_GROUPS.find((item) => item.id === selectedIpadLine.value)
    if (line) {
      list = list.filter((item) => !item.group || item.group === line.group || item.group.startsWith(line.group) || item.group === 'ПО / плата')
    }
  }
  return list
})

const needsIphoneModel = computed(() => {
  if (selectedDevice.value !== 'iphone' || isUnknown.value) return false
  return matchProblemItems(categoryItems.value, currentProblem.value || { id: '', label: '', keywords: [] })
    .some((item) => Boolean(item.modelRange))
})

const needsIpadLine = computed(() => {
  if (selectedDevice.value !== 'ipad' || isUnknown.value) return false
  const groups = new Set(matchProblemItems(categoryItems.value, currentProblem.value || { id: '', label: '', keywords: [] }).map((item) => item.group).filter(Boolean))
  return groups.size > 1
})

const selectedServiceItem = computed(() => {
  if (!selectedService.value) return matchedItems.value.length === 1 ? matchedItems.value[0] : null
  return matchedItems.value.find((item) => (item.key || item.name) === selectedService.value) || null
})

const PROBLEM_TITLES: Record<string, string> = {
  smartphone: 'Что случилось со смартфоном?',
  notebook: 'Что случилось с ноутбуком?',
  iphone: 'Что случилось с iPhone?',
  pc: 'Что случилось с системным блоком?',
  tablet: 'Что случилось с планшетом?',
  macbook: 'Что случилось с MacBook?',
  ipad: 'Что случилось с iPad?',
  imac: 'Что случилось с iMac?',
  monoblock: 'Что случилось с моноблоком?',
  software: 'Что нужно настроить?',
  additional: 'Какая услуга нужна?',
}

const IPHONE_GROUP_LABELS: Record<string, string> = {
  'До 8': '7 / 8 / SE',
  'X–13': 'X — 13',
  '14–15': '14 / 15',
  '16': '16',
  '16 Pro': '16 Pro',
  '17': '17',
  '17 Pro': '17 Pro',
}

const iphoneModelGroups = computed(() => {
  const order = ['До 8', 'X–13', '14–15', '16', '16 Pro', '17', '17 Pro']
  const map = new Map<string, typeof IPHONE_MODELS[number][]>()
  for (const model of IPHONE_MODELS) {
    const list = map.get(model.suffix) || []
    list.push(model)
    map.set(model.suffix, list)
  }
  return order.flatMap((suffix) => {
    const models = map.get(suffix)
    return models?.length ? [{ suffix, title: IPHONE_GROUP_LABELS[suffix] || suffix, models }] : []
  })
})

const heading = computed(() => {
  if (stage.value === 'model') return needsIpadLine.value ? 'Какой iPad?' : 'Какая модель iPhone?'
  if (stage.value === 'offer') return 'Ориентир по стоимости'
  if (selectedDevice.value) return PROBLEM_TITLES[selectedDevice.value] || 'Что случилось с техникой?'
  return 'Что нужно отремонтировать?'
})

const subheading = computed(() => {
  if (stage.value === 'device') return 'Выберите устройство — покажем типовые неисправности и ориентир по стоимости.'
  if (stage.value === 'problem') return 'Можно не угадывать точную поломку — есть пункт «Другая проблема».'
  if (stage.value === 'model') return 'Модель нужна, только если от неё зависит цена. Если не уверены — пропустите.'
  return 'Точную сумму согласуем до работ.'
})

function afterProblem(): Stage {
  if (isUnknown.value) return 'offer'
  if (needsIphoneModel.value || needsIpadLine.value) return 'model'
  return 'offer'
}

function notifyOrderForm(item?: CatalogPrice | null) {
  const work = item || selectedServiceItem.value
  applyQuizLead({
    device: categoryForDevice.value,
    deviceId: selectedDevice.value,
    problem: currentProblem.value?.label || '',
    problemId: currentProblem.value?.id || '',
    serviceName: work?.name || '',
    serviceKey: work?.key || '',
    priceLabel: work ? catalogPriceLabel(work) : '',
    phone: '',
    name: '',
  })
  if (!import.meta.client) return
  window.dispatchEvent(new CustomEvent('quiz:select', {
    detail: {
      device: categoryForDevice.value,
      service: work?.name || '',
      serviceKey: work?.key || '',
      problem: currentProblem.value?.label || '',
    },
  }))
}

function applyDevice(id: string) {
  selectedDevice.value = id
  selectedProblem.value = ''
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  stage.value = 'problem'
  reachGoal('quiz_device', { device: id })
}

function pick(id: string) {
  applyDevice(id)
}

function backToDevice() {
  selectedDevice.value = ''
  selectedProblem.value = ''
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  stage.value = 'device'
}

function backToProblem() {
  selectedProblem.value = ''
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  stage.value = 'problem'
}

function goBack() {
  if (stage.value === 'offer') {
    if (needsIphoneModel.value || needsIpadLine.value) {
      selectedService.value = ''
      selectedModel.value = ''
      selectedIpadLine.value = ''
      stage.value = 'model'
      return
    }
    backToProblem()
    return
  }
  if (stage.value === 'model') {
    backToProblem()
    return
  }
  backToDevice()
}

function skipModel() {
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  stage.value = 'offer'
}

function onHeroConfigure(event: Event) {
  const detail = (event as CustomEvent).detail || {}
  const device = String(detail.device || '')
  const problemId = String(detail.problemId || '')
  if (!device) return
  applyDevice(device)
  nextTick(() => {
    const problem = problems.value.find((item) => item.id === problemId)
    if (problem) selectProblem(problem)
  })
}

onMounted(() => {
  window.addEventListener('quiz:configure', onHeroConfigure)
})
onBeforeUnmount(() => {
  window.removeEventListener('quiz:configure', onHeroConfigure)
})

function selectProblem(problem: QuizProblem) {
  selectedProblem.value = problem.id
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  stage.value = afterProblem()
  if (problem.unknown) notifyOrderForm()
}

function selectIphoneModel(id: string) {
  selectedModel.value = id
  selectedService.value = ''
  stage.value = 'offer'
}

function selectIpadLine(id: string) {
  selectedIpadLine.value = id
  selectedService.value = ''
  stage.value = 'offer'
}

function selectWork(item: CatalogPrice) {
  selectedService.value = item.key || item.name
  notifyOrderForm(item)
  reachGoal('quiz_complete', { device: selectedDevice.value, service: item.name })
}

function goToOrder() {
  notifyOrderForm()
  document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' })
}

watch(matchedItems, (list) => {
  if (stage.value !== 'offer' || selectedService.value || list.length !== 1) return
  selectedService.value = list[0].key || list[0].name
  notifyOrderForm(list[0])
})

watch(
  [categoryForDevice, currentProblem, selectedServiceItem],
  () => {
    if (!categoryForDevice.value && !currentProblem.value) return
    notifyOrderForm()
  },
)
</script>

<template>
  <section class="picker" id="services" :class="{ compact: stage === 'device' }">
    <div v-show="stage === 'device'" class="wrap extras">
      <p class="extras-label">Другие категории</p>
      <div class="pills">
        <button
          v-for="device in moreDevices"
          :key="device.id"
          type="button"
          class="pill"
          @click="pick(device.id)"
        >
          {{ device.label }}
        </button>
      </div>
    </div>
    <div v-show="stage !== 'device'" class="wrap">
      <p class="eyebrow">Быстрый подбор</p>
      <h2 class="title">{{ heading }}</h2>
      <p class="subtitle">{{ subheading }}</p>

      <div v-if="selectedDevice" class="stage">
        <nav class="path" aria-label="Шаги подбора">
          <button type="button" class="path-back" @click="goBack">Назад</button>
          <ol>
            <li>
              <button type="button" @click="backToDevice">{{ selectedDeviceInfo?.label }}</button>
            </li>
            <li v-if="currentProblem">
              <button
                type="button"
                :aria-current="stage === 'problem' ? 'step' : undefined"
                :disabled="stage === 'problem'"
                @click="backToProblem"
              >{{ currentProblem.label }}</button>
            </li>
            <li v-if="stage === 'model'" aria-current="step">Модель</li>
            <li v-if="stage === 'offer'" aria-current="step">Стоимость</li>
          </ol>
        </nav>

        <div v-if="stage === 'problem'" class="problems">
          <button
            v-for="problem in problems"
            :key="problem.id"
            type="button"
            class="problem"
            :class="{ unknown: problem.unknown }"
            @click="selectProblem(problem)"
          >
            {{ problem.label }}
          </button>
        </div>

        <div v-if="stage === 'model' && needsIphoneModel" class="models">
          <div v-for="group in iphoneModelGroups" :key="group.suffix" class="model-group">
            <p class="group-label">{{ group.title }}</p>
            <div class="pills">
              <button
                v-for="model in group.models"
                :key="model.id"
                type="button"
                class="pill"
                :class="{ active: selectedModel === model.id }"
                @click="selectIphoneModel(model.id)"
              >
                {{ model.label }}
              </button>
            </div>
          </div>
          <button type="button" class="skip" @click="skipModel">Не уверен в модели</button>
        </div>

        <div v-if="stage === 'model' && needsIpadLine" class="models">
          <div class="pills">
            <button
              v-for="group in IPAD_GROUPS"
              :key="group.id"
              type="button"
              class="pill"
              :class="{ active: selectedIpadLine === group.id }"
              @click="selectIpadLine(group.id)"
            >
              {{ group.label }}
            </button>
          </div>
          <button type="button" class="skip" @click="skipModel">Не уверен в модели</button>
        </div>

        <div v-if="stage === 'offer'" class="offer">
          <p class="offer-device">{{ selectedDeviceInfo?.label }}</p>
          <p v-if="currentProblem" class="offer-problem">{{ currentProblem.label }}</p>

          <template v-if="isUnknown || !matchedItems.length">
            <p class="offer-kicker">Нужна оценка мастера</p>
            <p class="offer-name">Опишите, что случилось</p>
            <p class="offer-note">Не нужно угадывать услугу. Мастер уточнит неисправность и назовёт цену до работ.</p>
          </template>

          <template v-else-if="matchedItems.length > 1 && !selectedServiceItem">
            <p class="offer-kicker">Возможные услуги</p>
            <div class="problems">
              <button
                v-for="item in matchedItems"
                :key="item.key || item.name"
                type="button"
                class="problem price-row"
                @click="selectWork(item)"
              >
                <span>{{ item.name }}</span>
                <b>{{ catalogPriceLabel(item) }}</b>
              </button>
            </div>
          </template>

          <template v-else-if="selectedServiceItem">
            <p class="offer-kicker">Возможная услуга</p>
            <p class="offer-name">{{ selectedServiceItem.name }}</p>
            <p class="offer-price">{{ catalogPriceLabel(selectedServiceItem) }}*</p>
            <p class="offer-note">Точная стоимость зависит от неисправности и запчастей и согласуется до ремонта.</p>
          </template>

          <button
            v-if="isUnknown || !matchedItems.length || selectedServiceItem"
            class="btn-fill offer-cta"
            type="button"
            @click="goToOrder"
          >
            Оставить заявку
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.picker {
  padding: 56px 0 40px;
  background: #fff;
  scroll-margin-top: calc(var(--header-h) + 12px);
}
.picker.compact {
  padding: 0;
}
.extras {
  padding: 8px 0 28px;
}
.extras-label {
  margin: 0 0 10px;
  text-align: center;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #9a9a9a;
}
.extras .pills {
  justify-content: center;
}
.eyebrow {
  text-align: center;
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  margin-bottom: 10px;
}
.title {
  text-align: center;
  font-size: clamp(26px, 4vw, 36px);
  font-weight: 800;
  margin-bottom: 10px;
}
.subtitle {
  text-align: center;
  font-size: 16px;
  line-height: 1.5;
  color: var(--dim);
  max-width: 560px;
  margin: 0 auto 32px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  max-width: 980px;
  margin: 0 auto;
}
.card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  min-height: 158px;
  padding: 20px;
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 20px;
  background: #fff;
  text-align: left;
  font-family: inherit;
  cursor: pointer;
  transition: border-color 0.2s, transform 0.2s, box-shadow 0.2s, background 0.2s;
}
.card:hover {
  border-color: rgba(253, 81, 25, 0.35);
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.06);
}
.card:hover .card-icon {
  background: #fff3ef;
}
.card:hover .card-mark {
  color: var(--brand);
}
.card.active {
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(253, 81, 25, 0.14);
  transform: none;
}
.card-icon {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border-radius: 12px;
  background: #f4f4f4;
  color: var(--brand);
  transition: background 0.2s;
}
.card-icon :deep(svg) {
  width: 24px;
  height: 24px;
}
.card-mark {
  position: absolute;
  top: 18px;
  right: 18px;
  width: 20px;
  height: 20px;
  color: #c8c8c8;
}
.card-mark svg {
  width: 20px;
  height: 20px;
  display: block;
}
.card.active .card-mark {
  color: var(--brand);
}
.card-name {
  margin-top: auto;
  padding-top: 18px;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.2;
}
.card-hint {
  margin-top: 6px;
  font-size: 13px;
  line-height: 1.35;
  color: var(--dim);
}
.other {
  max-width: 980px;
  margin: 28px auto 0;
  text-align: center;
}
.other-title,
.models-title {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dim);
  margin-bottom: 10px;
}
.pills {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}
.pill {
  min-height: 40px;
  padding: 8px 16px;
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 999px;
  background: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s, color 0.15s;
}
.pill:hover {
  background: #fff3ef;
  border-color: rgba(253, 81, 25, 0.28);
}
.pill.active {
  border-color: var(--brand);
  color: var(--brand);
  background: #fff3ef;
}
.stage {
  max-width: 760px;
  margin: 8px auto 0;
}
.path {
  display: flex;
  align-items: center;
  gap: 12px 16px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}
.path-back {
  flex-shrink: 0;
  min-height: 40px;
  padding: 0 14px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  background: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
}
.path-back:hover { border-color: rgba(253, 81, 25, 0.35); color: var(--brand); }
.path ol {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 0;
  list-style: none;
  font-size: 14px;
  color: var(--dim);
}
.path li {
  display: flex;
  align-items: center;
}
.path li:not(:last-child)::after {
  content: '→';
  margin: 0 8px;
  color: #ccc;
}
.path button {
  border: 0;
  background: none;
  padding: 0;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  color: var(--brand);
  cursor: pointer;
}
.path button:disabled {
  color: inherit;
  font-weight: 600;
  cursor: default;
}
.path li[aria-current="step"] {
  color: #111;
  font-weight: 700;
}
.problems {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.problem {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 52px;
  padding: 12px 16px;
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 14px;
  background: #fff;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
}
.problem:hover {
  border-color: rgba(253, 81, 25, 0.35);
  background: #fffaf8;
}
.problem.active {
  border-color: var(--brand);
  background: #fff3ef;
}
.problem.unknown {
  border-style: dashed;
  color: #555;
}
.price-row b {
  color: var(--brand);
  font-size: 14px;
  white-space: nowrap;
}
.models {
  margin-top: 4px;
}
.model-group {
  margin-bottom: 14px;
}
.group-label {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--dim);
  margin-bottom: 8px;
  text-align: left;
}
.models .pills { justify-content: flex-start; }
.skip {
  display: inline-block;
  margin-top: 6px;
  border: 0;
  background: none;
  color: var(--brand);
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  padding: 0;
}
.skip:hover { opacity: 0.8; }
.offer {
  margin-top: 24px;
  padding: 22px;
  border: 1px solid rgba(0, 0, 0, 0.07);
  border-radius: 18px;
  background: #fafafa;
}
.offer-device {
  font-size: 13px;
  font-weight: 700;
  color: var(--dim);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}
.offer-problem {
  margin: 4px 0 16px;
  font-size: 20px;
  font-weight: 800;
}
.offer-kicker {
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--dim);
  margin-bottom: 6px;
}
.offer-name {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 6px;
}
.offer-price {
  font-size: 28px;
  font-weight: 800;
  color: var(--brand);
  letter-spacing: -0.03em;
  margin-bottom: 8px;
}
.offer-note {
  font-size: 13px;
  line-height: 1.45;
  color: var(--dim);
}
.offer-cta {
  margin-top: 18px;
  width: 100%;
  border: 0;
}
@media (max-width: 880px) {
  .grid { grid-template-columns: 1fr 1fr; }
  .card { min-height: 132px; }
  .picker { padding: 20px 0 16px; }
  .subtitle { margin-bottom: 18px; }
}
@media (max-width: 560px) {
  .picker { padding: 12px 0 20px; }
  .subtitle { font-size: 14px; margin-bottom: 22px; }
  .grid { gap: 10px; }
  .card { min-height: 138px; padding: 16px; border-radius: 16px; }
  .card-name { font-size: 16px; padding-top: 14px; }
  .card-hint { font-size: 12px; }
  .card-icon { width: 42px; height: 42px; }
  .offer { padding: 16px; }
  .offer-price { font-size: 24px; }
}
</style>
