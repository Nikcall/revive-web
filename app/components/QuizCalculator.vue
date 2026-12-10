<script setup lang="ts">
import { catalogPriceLabel, type CatalogPrice } from '#shared/catalog'
import { submitLead } from '~/composables/useLead'
import {
  DEVICE_MAP,
  IPHONE_MODELS,
  IPAD_GROUPS,
  FEATURED_DEVICE_IDS,
  OTHER_DEVICE_IDS,
  devicesByIds,
  deviceIdFromSlug,
} from '~/config/devices'
import { QUIZ_PROBLEMS, matchProblemItems, type QuizProblem } from '~/config/quiz-problems'
import { iconSvg } from '~/config/icons'

type QuizStep = 'device' | 'problem' | 'model' | 'offer'

const props = defineProps<{
  catalogPrices?: CatalogPrice[]
  presetDevice?: string
  skipDeviceStep?: boolean
}>()

const items = computed(() => props.catalogPrices || [])
const { content } = await useCms()
const contacts = computed(() => content.value.settings)
const route = useRoute()
const { capture } = useAttribution()
const { reachGoal } = useAnalytics()
const { apply: applyQuizLead } = useQuizLead()

const step = ref<QuizStep>('device')
const selectedDevice = ref('')
const selectedProblem = ref('')
const selectedModel = ref('')
const selectedIpadLine = ref('')
const selectedService = ref('')
const transitionName = ref('quiz-fade')
const name = ref('')
const phone = ref('')
const consent = ref(false)
const company = ref('')
const attempted = ref(false)
const status = ref<'idle' | 'loading' | 'ok' | 'error'>('idle')
const errorMessage = ref('')

const selectedDeviceInfo = computed(() => DEVICE_MAP.find((d) => d.id === selectedDevice.value))
const categoryForDevice = computed(() => selectedDeviceInfo.value?.crm || '')
const categoryItems = computed(() => items.value.filter((item) => item.category_name === categoryForDevice.value))
const problems = computed(() => QUIZ_PROBLEMS[selectedDevice.value] || QUIZ_PROBLEMS.smartphone)
const currentProblem = computed(() => problems.value.find((item) => item.id === selectedProblem.value) || null)
const isUnknown = computed(() => Boolean(currentProblem.value?.unknown))

const featuredDevices = devicesByIds(FEATURED_DEVICE_IDS)
const extraDevices = devicesByIds(OTHER_DEVICE_IDS)

const matchedItems = computed(() => {
  if (!currentProblem.value || isUnknown.value) return []
  let list = matchProblemItems(categoryItems.value, currentProblem.value)
  if (selectedDevice.value === 'iphone' && selectedModel.value) {
    const model = IPHONE_MODELS.find((item) => item.id === selectedModel.value)
    if (model) list = list.filter((item) => !item.modelRange || item.modelRange === model.suffix)
  }
  if (selectedDevice.value === 'ipad' && selectedIpadLine.value) {
    const line = IPAD_GROUPS.find((item) => item.id === selectedIpadLine.value)
    if (line) list = list.filter((item) => !item.group || item.group === line.group || item.group.startsWith(line.group) || item.group === 'ПО / плата')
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

const hideUntilDevice = computed(() => props.skipDeviceStep && !props.presetDevice)
const quizReady = computed(() => !hideUntilDevice.value || Boolean(selectedDevice.value))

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

const sectionTitle = computed(() => {
  if (step.value === 'model' && needsIphoneModel.value) return 'Какая модель iPhone?'
  if (step.value === 'model' && needsIpadLine.value) return 'Какой iPad?'
  if (selectedDevice.value) return PROBLEM_TITLES[selectedDevice.value] || 'Что случилось с техникой?'
  return 'Что нужно отремонтировать?'
})

const sectionLead = computed(() => {
  if (step.value === 'model' && needsIphoneModel.value) {
    return 'Цена экрана, батареи и разъёма зависит от поколения.'
  }
  if (step.value === 'offer') return ''
  if (selectedDevice.value) {
    return 'Выберите проблему — покажем стоимость подходящей услуги.\nТочную цену согласуем после диагностики и до начала ремонта.'
  }
  return 'Выберите устройство, чтобы узнать стоимость ремонта'
})

const phoneValid = computed(() => phone.value.replace(/\D/g, '').length === 11)

function priceLabel(item: CatalogPrice) {
  return catalogPriceLabel(item)
}

function setStep(next: QuizStep, reverse = false) {
  transitionName.value = reverse ? 'quiz-fade-reverse' : 'quiz-fade'
  step.value = next
}

function afterProblem(): QuizStep {
  if (isUnknown.value) return 'offer'
  if (needsIphoneModel.value || needsIpadLine.value) return 'model'
  return 'offer'
}

function applyDevice(id: string, fromPreset = false) {
  selectedDevice.value = id
  selectedProblem.value = ''
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  status.value = 'idle'
  if (!fromPreset) reachGoal('quiz_device', { device: id })
  setStep('problem')
}

function applyPreset() {
  const id = deviceIdFromSlug(props.presetDevice) || deviceIdFromSlug(String(route.query.device || ''))
  if (id) applyDevice(id, true)
}

applyPreset()
watch(() => props.presetDevice, applyPreset)
watch(() => route.query.device, applyPreset)

onMounted(() => {
  window.addEventListener('quiz:device', onExternalDevice)
})
onBeforeUnmount(() => {
  window.removeEventListener('quiz:device', onExternalDevice)
})

function onExternalDevice(event: Event) {
  const detail = (event as CustomEvent).detail || {}
  const id = String(detail.device || '')
  const problemId = String(detail.problemId || '')
  if (id) applyDevice(id)
  nextTick(() => {
    const problem = problems.value.find((item) => item.id === problemId)
    if (problem) selectProblem(problem)
    document.getElementById('quiz')?.scrollIntoView({ behavior: 'smooth' })
  })
}

function selectDevice(id: string) {
  applyDevice(id)
}

function selectProblem(problem: QuizProblem) {
  selectedProblem.value = problem.id
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  setStep(afterProblem())
  if (problem.unknown) notifyOrderForm()
}

function selectIphoneModel(id: string) {
  selectedModel.value = id
  selectedService.value = ''
  setStep('offer')
}

function selectIpadLine(id: string) {
  selectedIpadLine.value = id
  selectedService.value = ''
  setStep('offer')
}

function selectWork(item: CatalogPrice) {
  selectedService.value = item.key || item.name
  notifyOrderForm(item)
  reachGoal('quiz_complete', { device: selectedDevice.value, service: item.name })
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
    phone: phone.value,
    name: name.value,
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

function goBack() {
  status.value = 'idle'
  attempted.value = false
  if (step.value === 'offer') {
    selectedService.value = ''
    if (needsIphoneModel.value || needsIpadLine.value) setStep('model', true)
    else setStep('problem', true)
    return
  }
  if (step.value === 'model') {
    selectedModel.value = ''
    selectedIpadLine.value = ''
    setStep('problem', true)
    return
  }
  pickAnotherDevice()
}

function pickAnotherDevice() {
  if (props.presetDevice) {
    selectedProblem.value = ''
    selectedModel.value = ''
    selectedIpadLine.value = ''
    selectedService.value = ''
    status.value = 'idle'
    setStep('problem', true)
    return
  }
  selectedDevice.value = ''
  selectedProblem.value = ''
  selectedModel.value = ''
  selectedIpadLine.value = ''
  selectedService.value = ''
  status.value = 'idle'
  setStep('device', true)
  nextTick(() => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })
  })
}

function goToOrder() {
  notifyOrderForm()
  document.getElementById('order')?.scrollIntoView({ behavior: 'smooth' })
}

function resetQuiz() {
  name.value = ''
  phone.value = ''
  consent.value = false
  attempted.value = false
  status.value = 'idle'
  errorMessage.value = ''
  pickAnotherDevice()
}

function maskPhone(raw: string) {
  let digits = raw.replace(/\D/g, '')
  if (!digits.length) return ''
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  if (!digits.startsWith('7')) digits = `7${digits}`
  digits = digits.slice(0, 11)
  const rest = digits.slice(1)
  let out = '+7'
  if (rest.length) out += ` (${rest.slice(0, 3)}`
  if (rest.length >= 3) out += ')'
  if (rest.length > 3) out += ` ${rest.slice(3, 6)}`
  if (rest.length > 6) out += `-${rest.slice(6, 8)}`
  if (rest.length > 8) out += `-${rest.slice(8, 10)}`
  return out
}

function onPhoneInput(event: Event) {
  phone.value = maskPhone((event.target as HTMLInputElement).value)
}

const leadSummary = computed(() => {
  return [
    selectedDeviceInfo.value ? `Устройство: ${selectedDeviceInfo.value.label}` : '',
    currentProblem.value ? `Проблема: ${currentProblem.value.label}` : '',
    selectedServiceItem.value ? `Ориентир: ${selectedServiceItem.value.name} — ${priceLabel(selectedServiceItem.value)}` : 'Нужна оценка мастера',
  ].filter(Boolean).join('\n')
})

function messengerHref(channel: 'telegram' | 'whatsapp' | 'max') {
  const href = contacts.value[channel] || ''
  if (!href) return ''
  if (channel === 'max') return href
  const separator = href.includes('?') ? '&' : '?'
  return `${href}${separator}text=${encodeURIComponent(`Здравствуйте! Хочу обратиться в REVIVE.\n${leadSummary.value}`)}`
}

async function onSubmit() {
  attempted.value = true
  if (!phoneValid.value || !consent.value) return
  status.value = 'loading'
  errorMessage.value = ''
  const attr = capture()
  try {
    const result = await submitLead({
      name: name.value,
      phone: phone.value,
      message: leadSummary.value,
      service: selectedServiceItem.value?.name || currentProblem.value?.label || selectedDeviceInfo.value?.label || 'Оценка ремонта',
      page_url: route.path,
      landing_page: attr.landing_page || route.path,
      referrer: attr.referrer,
      utm_source: attr.utm_source,
      utm_medium: attr.utm_medium,
      utm_campaign: attr.utm_campaign,
      utm_content: attr.utm_content,
      utm_term: attr.utm_term,
      yclid: attr.yclid,
      company: company.value,
    })
    status.value = 'ok'
    reachGoal('quiz_lead_success', { device: selectedDevice.value, forwarded: String(Boolean(result.forwarded)) })
    errorMessage.value = result.lead_id
      ? `Заявка №${result.lead_id} принята. Перезвоним и уточним детали.`
      : 'Заявка принята. Перезвоним и уточним детали.'
  } catch {
    status.value = 'error'
    errorMessage.value = 'Не отправилось. Напишите в мессенджер — мы на связи.'
  }
}

watch(matchedItems, (list) => {
  if (step.value !== 'offer' || selectedService.value || list.length !== 1) return
  selectedService.value = list[0].key || list[0].name
  notifyOrderForm(list[0])
})

watch(
  [categoryForDevice, currentProblem, selectedServiceItem, phone, name],
  () => {
    if (!categoryForDevice.value && !currentProblem.value) return
    notifyOrderForm()
  },
)
</script>

<template>
  <section v-if="quizReady" id="quiz" class="quiz-section">
    <div class="wrap">
      <p class="eyebrow">Ориентировочная стоимость</p>
      <h2>{{ sectionTitle }}</h2>
      <p v-if="sectionLead" class="lead">{{ sectionLead }}</p>

      <div class="quiz">
        <Transition :name="transitionName" mode="out-in">
          <div :key="step + selectedDevice" class="quiz-body">
            <div v-if="step === 'device' && !skipDeviceStep && !presetDevice" class="quiz-step">
              <div class="quiz-grid quiz-grid-devices">
                <button v-for="d in featuredDevices" :key="d.id" type="button" class="quiz-card" @click="selectDevice(d.id)">
                  <span class="quiz-card-icon" aria-hidden="true" v-html="iconSvg(d.id)" />
                  <span class="quiz-card-label">{{ d.label }}</span>
                </button>
              </div>
              <nav class="quiz-other" aria-label="Другие устройства">
                <p class="quiz-other-title">Другие устройства</p>
                <div class="quiz-other-row">
                  <template v-for="(d, index) in extraDevices" :key="d.id">
                    <span v-if="index" class="quiz-other-sep" aria-hidden="true">·</span>
                    <button type="button" class="quiz-other-link" @click="selectDevice(d.id)">
                      {{ d.id === 'software' ? 'ПО' : d.label }}
                    </button>
                  </template>
                </div>
              </nav>
            </div>

            <div v-else-if="step === 'problem'" class="quiz-step">
              <div class="quiz-list">
                <button
                  v-for="problem in problems"
                  :key="problem.id"
                  type="button"
                  class="quiz-list-item"
                  :class="{ unknown: problem.unknown }"
                  @click="selectProblem(problem)"
                >
                  <span>{{ problem.label }}</span>
                  <span class="quiz-service-meta">
                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
                  </span>
                </button>
              </div>
              <p class="quiz-diag">Диагностика бесплатна при выполнении ремонта.</p>
              <button v-if="!presetDevice" type="button" class="quiz-restart" @click="pickAnotherDevice">Выбрать другое устройство</button>
            </div>

            <div v-else-if="step === 'model' && needsIphoneModel" class="quiz-step">
              <button type="button" class="quiz-back" @click="goBack">Назад</button>
              <div class="quiz-grid quiz-grid-models">
                <button v-for="m in IPHONE_MODELS" :key="m.id" type="button" class="quiz-card quiz-card-sm" @click="selectIphoneModel(m.id)">
                  <span class="quiz-card-label">{{ m.label }}</span>
                </button>
              </div>
            </div>

            <div v-else-if="step === 'model' && needsIpadLine" class="quiz-step">
              <button type="button" class="quiz-back" @click="goBack">Назад</button>
              <div class="quiz-grid">
                <button v-for="g in IPAD_GROUPS" :key="g.id" type="button" class="quiz-card" @click="selectIpadLine(g.id)">
                  <span class="quiz-card-label">{{ g.label }}</span>
                </button>
              </div>
            </div>

            <div v-else class="quiz-step">
              <button type="button" class="quiz-back" @click="goBack">Назад</button>
              <p class="quiz-device-label">
                <span class="quiz-device-dot" />
                {{ selectedDeviceInfo?.label }}{{ currentProblem ? ` · ${currentProblem.label}` : '' }}
              </p>

              <div v-if="isUnknown || !matchedItems.length" class="quiz-result">
                <p class="quiz-result-name">Опишите проблему мастеру</p>
                <p class="quiz-result-note">Не нужно угадывать услугу. Мастер уточнит неисправность и назовёт цену до работ.</p>
              </div>

              <div v-else-if="matchedItems.length > 1 && !selectedServiceItem" class="quiz-list">
                <p class="quiz-hint">Подходящие услуги:</p>
                <button
                  v-for="item in matchedItems"
                  :key="item.key || item.name"
                  type="button"
                  class="quiz-list-item"
                  @click="selectWork(item)"
                >
                  <span>{{ item.name }}</span>
                  <span class="quiz-price">{{ priceLabel(item) }}</span>
                </button>
              </div>

              <div v-else-if="selectedServiceItem" class="quiz-result">
                <p class="quiz-result-name">{{ selectedServiceItem.name }}</p>
                <p class="quiz-result-price">{{ priceLabel(selectedServiceItem) }}</p>
                <p class="quiz-result-note">Точная стоимость зависит от неисправности и необходимых запчастей.</p>
              </div>

              <button
                v-if="isUnknown || !matchedItems.length || selectedServiceItem"
                class="quiz-cta btn-fill"
                type="button"
                @click="goToOrder"
              >
                Оставить заявку
              </button>

              <div class="quiz-messengers">
                <a v-if="contacts.whatsapp" class="quiz-msg whatsapp" :href="messengerHref('whatsapp')" target="_blank" rel="nofollow">Написать в WhatsApp</a>
                <a v-if="contacts.telegram" class="quiz-msg telegram" :href="messengerHref('telegram')" target="_blank" rel="nofollow">Написать в Telegram</a>
                <a v-if="contacts.max" class="quiz-msg max" :href="messengerHref('max')" target="_blank" rel="nofollow">Написать в MAX</a>
              </div>
              <button v-if="!presetDevice" type="button" class="quiz-restart" @click="pickAnotherDevice">Выбрать другое устройство</button>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </section>
</template>

<style scoped>
.quiz-section { padding: 64px 0 24px; background: #fff; }
.eyebrow { color: var(--brand); font-size: 13px; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; text-align: center; margin-bottom: 8px; }
.quiz-section h2 { text-align: center; font-size: clamp(24px, 4vw, 36px); font-weight: 800; margin-bottom: 8px; }
.lead { text-align: center; color: var(--dim); font-size: 16px; line-height: 1.5; max-width: 640px; margin: 0 auto 28px; white-space: pre-line; }
.quiz { background: #fff; border-radius: 16px; border: 1px solid var(--border); overflow: hidden; box-shadow: 0 10px 40px rgba(0, 0, 0, 0.04); }
.quiz-body { padding: 24px; }
.quiz-title { font-size: 22px; font-weight: 800; margin-bottom: 8px; }
.quiz-back, .quiz-more, .quiz-restart { display: inline-flex; background: none; border: 0; color: var(--dim); font-size: 13px; font-weight: 600; cursor: pointer; padding: 8px 0; margin-bottom: 8px; font-family: inherit; }
.quiz-more, .quiz-restart { display: block; width: 100%; text-align: center; }
.quiz-back:hover, .quiz-more:hover, .quiz-restart:hover { color: var(--brand); }
.quiz-device-label { display: inline-flex; align-items: center; gap: 7px; width: fit-content; padding: 6px 10px; border-radius: 999px; background: var(--soft); font-size: 12px; font-weight: 700; color: var(--brand); margin-bottom: 16px; }
.quiz-device-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
.quiz-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 10px; }
.quiz-grid-devices { grid-template-columns: 1fr 1fr; }
.quiz-grid-models { grid-template-columns: repeat(auto-fill, minmax(120px, 1fr)); }
.quiz-other { margin-top: 16px; text-align: center; }
.quiz-other-title { font-size: 11px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--dim); margin-bottom: 6px; }
.quiz-other-row { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; }
.quiz-other-link { border: 0; background: none; color: var(--brand); font-weight: 700; font-size: 14px; cursor: pointer; font-family: inherit; padding: 6px 8px; }
.quiz-other-link:hover { opacity: 0.8; }
.quiz-other-sep { color: var(--dim); padding: 0 2px; }
.quiz-card { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; min-height: 96px; padding: 18px 12px; background: #fafafa; border: 2px solid var(--border); border-radius: 14px; cursor: pointer; font-family: inherit; }
.quiz-card:hover { border-color: var(--brand); background: var(--soft); }
.quiz-card-icon { width: 28px; height: 28px; color: var(--brand); }
.quiz-card-icon :deep(svg) { width: 100%; height: 100%; }
.quiz-card-label { font-size: 13px; font-weight: 700; text-align: center; }
.quiz-card-sm { min-height: 56px; padding: 12px 10px; }
.quiz-list { display: flex; flex-direction: column; gap: 6px; }
.quiz-list-item { display: flex; justify-content: space-between; align-items: center; gap: 16px; min-height: 56px; padding: 14px 16px; background: #fafafa; border: 1px solid var(--border); border-radius: 12px; cursor: pointer; font-family: inherit; text-align: left; font-size: 14px; font-weight: 600; }
.quiz-list-item:hover { border-color: var(--brand); background: var(--soft); }
.quiz-list-item.unknown { border-style: dashed; }
.quiz-service-meta svg { width: 16px; height: 16px; color: var(--brand); }
.quiz-price { font-weight: 700; color: var(--brand); white-space: nowrap; }
.quiz-empty-pick { padding: 12px 0 8px; color: var(--dim); font-size: 15px; line-height: 1.5; }
.quiz-empty-pick a { color: var(--brand); font-weight: 700; }
.quiz-diag { margin-top: 16px; font-size: 13px; color: var(--dim); line-height: 1.5; text-align: center; }
.quiz-hint { font-size: 13px; color: var(--dim); margin-bottom: 8px; }
.quiz-result { display: flex; flex-direction: column; gap: 8px; padding: 20px; background: #fafafa; border-radius: 14px; border: 1px solid var(--border); margin-bottom: 12px; }
.quiz-result-name { font-size: 18px; font-weight: 800; }
.quiz-result-price { font-size: 32px; font-weight: 800; color: var(--brand); letter-spacing: -0.03em; }
.quiz-result-note { font-size: 13px; color: var(--dim); line-height: 1.45; }
.quiz-form { position: relative; display: flex; flex-direction: column; gap: 12px; }
.field { display: flex; flex-direction: column; gap: 6px; }
.field > span { font-size: 14px; font-weight: 600; }
.field small { color: #7a8389; font-size: 12px; font-weight: 500; }
.field input { padding: 16px; border-radius: 8px; border: 1px solid #c7c7c7; font-size: 16px; font-family: inherit; }
.field input.invalid { border-color: #c62828; }
.consent { display: flex; align-items: flex-start; gap: 10px; color: #555; font-size: 13px; line-height: 1.5; }
.consent input { width: 20px; height: 20px; margin-top: 3px; accent-color: var(--brand); }
.quiz-cta { width: 100%; border: 0; cursor: pointer; }
.quiz-messengers { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
.quiz-msg { display: grid; place-items: center; min-height: 44px; border-radius: 10px; font-size: 13px; font-weight: 700; background: #fff; border: 1px solid var(--border); }
.quiz-msg.whatsapp { color: #128c7e; }
.quiz-msg.telegram { color: #1d98dc; }
.quiz-msg.max { color: #4b5bf0; }
.ok { color: #0a7; font-weight: 700; }
.err { color: #c33; font-weight: 600; }
.hp { position: absolute; left: -9999px; height: 0; overflow: hidden; }
.quiz-fade-enter-active, .quiz-fade-leave-active, .quiz-fade-reverse-enter-active, .quiz-fade-reverse-leave-active { transition: opacity 0.2s ease, transform 0.2s ease; }
.quiz-fade-enter-from { opacity: 0; transform: translateX(16px); }
.quiz-fade-leave-to { opacity: 0; transform: translateX(-16px); }
@media (max-width: 580px) {
  .quiz-section { padding: 40px 0 8px; }
  .quiz-body { padding: 16px; }
  .quiz-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .quiz-messengers { grid-template-columns: 1fr; }
  .quiz-result-price { font-size: 26px; }
}
</style>
