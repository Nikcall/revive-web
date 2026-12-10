<script setup lang="ts">
import type { CmsContacts } from '~/types/cms'
import type { CatalogPrice } from '#shared/catalog'
import { catalogPriceLabel } from '#shared/catalog'
import { DEVICE_HINTS, DEVICE_MAP } from '~/config/devices'
import { iconSvg } from '~/config/icons'

const props = defineProps<{ contacts: CmsContacts; catalogPrices?: CatalogPrice[] }>()
const catalogPrices = ref<CatalogPrice[]>(props.catalogPrices || [])
const name = ref('')
const phone = ref('')
const problem = ref('')
const consent = ref(false)
const company = ref('')
const photo = ref<File | null>(null)
const photoName = ref('')
const photoError = ref('')
const photoPreview = ref('')
const device = ref('')
const selectedServiceKey = ref('')
const status = ref<'idle' | 'loading' | 'ok' | 'error'>('idle')
const message = ref('')
const successMessage = ref('Заявка принята! Спасибо, что обратились в REVIVE. В ближайшее время мы свяжемся с вами, уточним детали и расскажем, что делать дальше.')
const uploadingPhoto = ref(false)

const route = useRoute()
const initialServiceName = computed(() => String(route.query.lead_service_name || ''))
const { reachGoal } = useAnalytics()
function syncLeadSelection() {
  const priceDevice = route.path === '/prices'
    ? DEVICE_MAP.find((item) => item.id === String(route.query.device || ''))?.crm || ''
    : ''
  if (route.query.lead_device) device.value = String(route.query.lead_device)
  else if (priceDevice) device.value = priceDevice
  if (route.query.lead_service) selectedServiceKey.value = String(route.query.lead_service)
}
syncLeadSelection()
watch(() => [route.query.lead_device, route.query.lead_service, route.query.device], syncLeadSelection)
const { serviceBySlug } = await useCms()
const { capture } = useAttribution()
const { lead: quizLead, clear: clearQuizLead } = useQuizLead()
const PROBLEM_MAX = 500
const forOrg = computed(() => route.path === '/b2b' || String(route.query.org || '') === '1')
const fromQuiz = computed(() => !forOrg.value && Boolean(quizLead.device || quizLead.problem || quizLead.serviceName))
const deviceHint = computed(() => DEVICE_HINTS[quizLead.deviceId] || '')
const editSelection = ref(false)
const showDeviceSelect = computed(() => !fromQuiz.value || editSelection.value)

function deviceLabel(value: string) {
  return DEVICE_MAP.find((item) => item.crm === value || item.id === value)?.label || value
}

const devices = computed(() => {
  const seen = new Set<string>()
  const list: string[] = []
  for (const item of [...catalogPrices.value].sort((a, b) => (a.sort || 0) - (b.sort || 0))) {
    if (!item.category_name || seen.has(item.category_name)) continue
    seen.add(item.category_name)
    list.push(item.category_name)
  }
  return list
})
const services = computed(() => catalogPrices.value
  .filter((item) => item.category_name === device.value)
  .sort((a, b) => (a.sort || 0) - (b.sort || 0)))
const selectedService = computed(() => services.value.find((item) => item.key === selectedServiceKey.value))
const messengerText = computed(() => {
  const parts = [
    device.value ? `Устройство: ${device.value}` : '',
    selectedService.value ? `Услуга: ${selectedService.value.name}` : initialServiceName.value ? `Услуга: ${initialServiceName.value}` : '',
    problem.value.trim() ? `Проблема: ${problem.value.trim()}` : '',
  ].filter(Boolean)
  return `Здравствуйте! Хочу обратиться в REVIVE.${parts.length ? `\n${parts.join('\n')}` : ''}`
})
function messengerHref(channel: 'telegram' | 'whatsapp' | 'vk' | 'max') {
  const href = props.contacts[channel] || ''
  if (!href || !['telegram', 'whatsapp'].includes(channel)) return href
  const separator = href.includes('?') ? '&' : '?'
  return `${href}${separator}text=${encodeURIComponent(messengerText.value)}`
}

watch(device, () => {
  const stillValid = services.value.some((item) => item.key === selectedServiceKey.value)
  if (!stillValid) selectedServiceKey.value = ''
})

function applyQuizLeadToForm() {
  if (forOrg.value) return
  if (!quizLead.device && !quizLead.problem && !quizLead.serviceName) return
  if (quizLead.device) device.value = quizLead.device
  editSelection.value = false
  nextTick(() => {
    if (quizLead.serviceKey && services.value.some((item) => item.key === quizLead.serviceKey)) {
      selectedServiceKey.value = quizLead.serviceKey
    } else if (quizLead.serviceName) {
      const match = services.value.find((item) => item.name === quizLead.serviceName)
      if (match) selectedServiceKey.value = match.key
    }
  })
  if (quizLead.phone && !phone.value) phone.value = quizLead.phone
  if (quizLead.name && !name.value) name.value = quizLead.name
}

watch(quizLead, applyQuizLeadToForm, { deep: true, immediate: true })
watch(forOrg, (enabled) => {
  if (!enabled) return
  device.value = ''
  selectedServiceKey.value = ''
  editSelection.value = false
}, { immediate: true })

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
  const el = event.target as HTMLInputElement
  phone.value = maskPhone(el.value)
}

function onPhotoInput(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0] || null
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSize = 8 * 1024 * 1024
  photoError.value = ''
  photo.value = null
  photoName.value = ''
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  photoPreview.value = ''
  if (!file) return
  if (!allowedTypes.includes(file.type)) {
    photoError.value = 'Поддерживаются JPG, PNG и WebP'
    return
  }
  if (file.size > maxSize) {
    photoError.value = 'Размер фото не должен превышать 8 МБ'
    return
  }
  photo.value = file
  photoName.value = file?.name || ''
  photoPreview.value = URL.createObjectURL(file)
}

function clearPhoto() {
  photo.value = null
  photoName.value = ''
  photoError.value = ''
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  photoPreview.value = ''
  const input = document.querySelector<HTMLInputElement>('.photo-field input[type="file"]')
  if (input) input.value = ''
}

onBeforeUnmount(() => {
  if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
  window.removeEventListener('quiz:select', onQuizSelect)
})

onMounted(() => {
  window.addEventListener('quiz:select', onQuizSelect)
  if (!catalogPrices.value.length) {
    void useCatalog().then(({ priceItems }) => {
      catalogPrices.value = priceItems.value
    })
  }
})

function onQuizSelect(e: Event) {
  const detail = (e as CustomEvent).detail || {}
  if (detail.device) device.value = String(detail.device)
  if (detail.problem || detail.service) {
    applyQuizLeadToForm()
  }
  nextTick(() => {
    if (detail.serviceKey && services.value.some((item) => item.key === detail.serviceKey)) {
      selectedServiceKey.value = String(detail.serviceKey)
    } else if (detail.service) {
      const match = services.value.find((item) => item.name === detail.service)
      if (match) selectedServiceKey.value = match.key
    }
  })
}

const attempted = ref(false)
const phoneValid = computed(() => phone.value.replace(/\D/g, '').length === 11)
const submitHint = computed(() => {
  if (attempted.value && !phoneValid.value) return 'Укажите номер телефона для обратного звонка.'
  if (attempted.value && !consent.value) return 'Подтвердите согласие на обработку данных.'
  return ''
})

function slugFromPath(path: string) {
  const raw = String(path || '').split('?')[0].split('#')[0]
  return raw.replace(/^\/+|\/+$/g, '').split('/')[0] || ''
}

function labelForSlug(slug: string) {
  const service = slug ? serviceBySlug(slug) : null
  if (service?.h1) return service.h1.replace(/\s+в Сургуте\.?$/i, '')
  if (service?.name) return `Ремонт ${service.name.toLowerCase()}`
  return ''
}

function serviceLabel(landingPage = '') {
  const fromRoute = String(route.params.slug || '')
  if (fromRoute) return labelForSlug(fromRoute)
  return labelForSlug(slugFromPath(landingPage))
}

function leadMessage(photoUrl = '') {
  const suggested = selectedService.value?.name || quizLead.serviceName || initialServiceName.value
  const sku = selectedService.value?.key || quizLead.serviceKey || ''
  return [
    forOrg.value ? 'Заявка для организации' : '',
    device.value ? `Устройство: ${device.value}` : '',
    quizLead.deviceId ? `device_id: ${quizLead.deviceId}` : '',
    quizLead.problem ? `Проблема квиза: ${quizLead.problem}` : '',
    quizLead.problemId ? `quiz_problem_id: ${quizLead.problemId}` : '',
    problem.value.trim() ? `Что сказал клиент: ${problem.value.trim()}` : '',
    suggested ? `Ориентир услуги: ${suggested}` : '',
    sku ? `suggested_service_id: ${sku}` : '',
    quizLead.priceLabel ? `Ориентир цены: ${quizLead.priceLabel}` : '',
    'confirmed_service_id:',
    photoUrl ? `Фото: ${photoUrl}` : '',
    'Связь: обратный звонок',
  ].filter(Boolean).join('\n')
}

async function onSubmit() {
  attempted.value = true
  if (!consent.value || !phoneValid.value) return
  status.value = 'loading'
  message.value = ''
  const attr = capture()
  try {
    let photoUrl = ''
    if (photo.value) {
      uploadingPhoto.value = true
      const upload = new FormData()
      upload.append('photo', photo.value)
      const result = await $fetch<{ url: string }>('/api/uploads', { method: 'POST', body: upload })
      photoUrl = result.url
      uploadingPhoto.value = false
    }
    const result = await submitLead({
      name: name.value,
      phone: phone.value,
      message: leadMessage(photoUrl),
      service: selectedService.value?.name || initialServiceName.value || serviceLabel(attr.landing_page),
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
    successMessage.value = result.lead_id
      ? `Заявка №${result.lead_id} принята! В ближайшее время мы свяжемся с вами и уточним детали.`
      : 'Заявка принята! Спасибо, что обратились в REVIVE. В ближайшее время мы свяжемся с вами, уточним детали и расскажем, что делать дальше.'
    reachGoal('lead_form_success', {
      channel: 'callback',
      has_device: String(Boolean(device.value)),
      has_service: String(Boolean(selectedService.value)),
    })
    name.value = ''
    phone.value = ''
    problem.value = ''
    photo.value = null
    photoName.value = ''
    photoError.value = ''
    if (photoPreview.value) URL.revokeObjectURL(photoPreview.value)
    photoPreview.value = ''
    device.value = ''
    selectedServiceKey.value = ''
    consent.value = false
    editSelection.value = false
    clearQuizLead()
  } catch {
    uploadingPhoto.value = false
    status.value = 'error'
    message.value = 'Не отправилось. Позвоните или напишите в мессенджер — мы на связи.'
  }
}
</script>

<template>
  <section class="order" id="order">
    <div class="wrap grid">
      <div class="copy">
        <p class="ol">Свяжитесь с нами</p>
        <h2>Свяжитесь<br />с <BrandText text="REVIVE" /></h2>
        <p class="lead">{{ forOrg ? 'Заявка для организации: уточним состав техники, согласуем работы и способ передачи.' : 'Опишите проблему — уточним детали, подскажем дальнейшие действия и при возможности сориентируем по стоимости.' }}</p>
        <ul class="proofs">
          <li>
            <span class="proof-icon" aria-hidden="true" v-html="iconSvg('chat')" />
            <strong>Ответим в рабочее время</strong>
            <span>Свяжемся в рабочее время и уточним детали.</span>
          </li>
          <li>
            <span class="proof-icon" aria-hidden="true" v-html="iconSvg('file')" />
            <strong>Без обязательств</strong>
            <span>Заявка не обязывает вас к ремонту.</span>
          </li>
          <li>
            <span class="proof-icon" aria-hidden="true" v-html="iconSvg('shield')" />
            <strong>Удобные каналы связи</strong>
            <span>Телефон, мессенджеры или форма на сайте.</span>
          </li>
        </ul>
      </div>
      <form id="order-form" @submit.prevent="onSubmit">
        <div class="hp" aria-hidden="true">
          <label>
            <span>Company</span>
            <input v-model="company" class="ym-disable-keys" type="text" tabindex="-1" autocomplete="off" />
          </label>
        </div>
        <div v-if="fromQuiz && !editSelection" class="quiz-card">
          <span class="quiz-ico" aria-hidden="true" v-html="iconSvg(quizLead.deviceId || 'smartphone')" />
          <div>
            <p class="quiz-card-device">{{ deviceLabel(quizLead.deviceId || quizLead.device) }}</p>
            <p class="quiz-card-hint">{{ selectedService?.name || quizLead.serviceName || deviceHint || quizLead.problem || 'Устройство из подбора' }}</p>
          </div>
          <button type="button" class="quiz-card-edit" @click="editSelection = true">Изменить</button>
        </div>
        <label v-if="showDeviceSelect" class="field">
          <span>Устройство</span>
          <select v-model="device">
            <option value="">Выберите устройство</option>
            <option v-for="item in devices" :key="item" :value="item">{{ deviceLabel(item) }}</option>
          </select>
        </label>
        <label v-if="services.length" class="field">
          <span>Услуга <small v-if="selectedService" class="selected-note">выбрана из прайса</small></span>
          <select v-model="selectedServiceKey">
            <option value="">Выберите услугу</option>
            <option v-for="item in services" :key="item.key" :value="item.key">
              {{ item.name }}{{ item.modelRange ? ` · ${item.modelRange}` : '' }} — {{ catalogPriceLabel(item) }}
            </option>
          </select>
        </label>
        <label class="field">
          <span>Телефон <small>*</small></span>
          <input
            :value="phone"
            class="ym-disable-keys"
            type="tel"
            autocomplete="tel"
            inputmode="tel"
            maxlength="18"
            placeholder="+7 (995) 000-00-00"
            :class="{ invalid: attempted && !phoneValid }"
            @input="onPhoneInput"
          />
        </label>
        <label class="field">
          <span>Что случилось</span>
          <textarea
            v-model="problem"
            class="ym-disable-keys"
            rows="3"
            :maxlength="PROBLEM_MAX"
            :placeholder="fromQuiz ? 'Можно дополнить описание' : 'Опишите проблему в нескольких словах…'"
          />
          <small class="counter">{{ problem.length }}/{{ PROBLEM_MAX }}</small>
        </label>
        <label class="photo-field">
          <span>Добавить фото <small>необязательно</small></span>
          <span class="photo-control">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V4m0 0 4 4m-4-4L8 8M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" /></svg>
            <span class="ym-hide-content">{{ photoName || 'Прикрепить фото' }}</span>
            <input type="file" class="ym-disable-keys" accept="image/jpeg,image/png,image/webp" @change="onPhotoInput" />
          </span>
          <small class="photo-help">JPG, PNG или WebP, до 8 МБ</small>
          <img v-if="photoPreview" class="photo-preview ym-hide-content" :src="photoPreview" alt="Предпросмотр фото неисправности" />
          <button v-if="photo" type="button" class="photo-remove" @click="clearPhoto">Удалить фото</button>
          <small v-if="photoError" class="photo-error" role="alert">{{ photoError }}</small>
        </label>
        <button class="btn-fill submit" type="submit" :disabled="status === 'loading'">
          {{ uploadingPhoto ? 'Загрузка фото…' : status === 'loading' ? 'Отправка заявки…' : 'Отправить заявку' }}
          <span aria-hidden="true">→</span>
        </button>
        <p v-if="status !== 'ok' && submitHint" class="submit-hint" aria-live="polite">{{ submitHint }}</p>
        <label class="consent">
          <input v-model="consent" type="checkbox" />
          <span>
            Я согласен на обработку персональных данных согласно
            <NuxtLink to="/privacy">политике конфиденциальности</NuxtLink>.
          </span>
        </label>
        <p v-if="status === 'ok'" class="ok ym-hide-content" role="status"><BrandText :text="successMessage" /></p>
        <p v-if="status === 'error'" class="err" role="alert">{{ message }}</p>
        <p class="or">Или напишите нам</p>
        <div class="channels ym-hide-content">
          <a
            v-if="contacts.whatsapp"
            class="channel-link"
            :href="messengerHref('whatsapp')"
            target="_blank"
            rel="nofollow"
            @click="reachGoal('contact_click', { channel: 'whatsapp' })"
          >
            <SocialIcon name="whatsapp" variant="glyph" />
            WhatsApp
          </a>
          <a
            v-if="contacts.telegram"
            class="channel-link"
            :href="messengerHref('telegram')"
            target="_blank"
            rel="nofollow"
            @click="reachGoal('contact_click', { channel: 'telegram' })"
          >
            <SocialIcon name="telegram" variant="glyph" />
            Telegram
          </a>
          <a
            v-if="contacts.max"
            class="channel-link"
            :href="messengerHref('max')"
            target="_blank"
            rel="nofollow"
            @click="reachGoal('contact_click', { channel: 'max' })"
          >
            <SocialIcon name="max" variant="glyph" />
            MAX
          </a>
        </div>
      </form>
    </div>
  </section>
</template>

<style scoped>
.order {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  padding: 88px 0 100px;
  background: #f7f7f5;
}
.order::before,
.order::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
}
.order::before {
  z-index: -2;
  height: 100%;
  background: url('/images/media/order-background-v2.webp') center bottom / cover no-repeat;
  background-color: #f7f7f5;
  transform: translateX(24px) scale(1.04);
  transform-origin: center bottom;
}
.order::after {
  z-index: -1;
  background:
    linear-gradient(90deg, rgba(250, 250, 248, 0.78) 0%, rgba(250, 250, 248, 0.76) 44%, rgba(250, 250, 248, 0.74) 62%, rgba(250, 250, 248, 0.95) 100%),
    linear-gradient(180deg, rgba(250, 250, 248, 0.86) 0%, rgba(250, 250, 248, 0.64) 28%, rgba(250, 250, 248, 0.16) 62%, rgba(250, 250, 248, 0.08) 100%);
}
.grid {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 0.88fr) minmax(480px, 1.12fr);
  gap: 64px;
  align-items: start;
}
.copy {
  position: relative;
  min-width: 0;
  min-height: 620px;
  box-sizing: border-box;
  padding: 18px 0 215px;
}
.copy > * {
  position: relative;
  z-index: 2;
}
.ol {
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 12px;
}
h2 {
  font-size: clamp(42px, 4.25vw, 62px);
  margin-bottom: 16px;
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.04em;
}
.lead {
  max-width: 500px;
  color: #444;
  margin-bottom: 36px;
  line-height: 1.6;
  font-size: 17px;
}
.proofs {
  list-style: none;
  display: grid;
  gap: 22px;
}
.proofs li {
  display: grid;
  grid-template-columns: 36px 1fr;
  grid-template-rows: auto auto;
  column-gap: 12px;
  row-gap: 3px;
}
.proof-icon {
  grid-row: 1 / span 2;
  width: 36px;
  height: 36px;
  color: var(--brand);
  display: grid;
  place-items: center;
  border: 1px solid color-mix(in srgb, var(--brand) 20%, transparent);
  border-radius: 50%;
  background: color-mix(in srgb, var(--brand) 6%, white);
}
.proof-icon :deep(svg) { width: 22px; height: 22px; }
.proofs strong { font-size: 15px; }
.proofs span { font-size: 13px; color: #575a5f; line-height: 1.45; }
.soc {
  display: flex;
  gap: 10px;
  align-items: center;
}
.soc a {
  display: grid;
  place-items: center;
  color: #555;
  transition: color 0.2s;
  padding: 7px;
}
.soc a:hover {
  color: var(--brand);
}
.soc :deep(.si-img) {
  width: 22px;
  height: 22px;
}
.soc :deep(.si) {
  width: 22px;
  height: 22px;
}
form {
  z-index: 3;
  position: relative;
  scroll-margin-top: calc(var(--header-h) + 16px);
  min-width: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 28px;
  border-radius: 24px;
  border: 1px solid rgba(20, 20, 20, 0.07);
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 24px 64px rgba(20, 20, 20, 0.08);
}
.optional-details {
  border-top: 1px solid #e5e5e5;
  padding-top: 12px;
}
.optional-details summary {
  color: var(--brand);
  cursor: pointer;
  font-size: 14px;
  font-weight: 700;
  list-style-position: inside;
}
.optional-details[open] summary {
  margin-bottom: 12px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field > span,
.channels-wrap legend {
  font-size: 14px;
  font-weight: 600;
}
.field .selected-note {
  margin-left: 6px;
  color: var(--brand);
  font-size: 11px;
  font-weight: 700;
}
.channels-wrap {
  border: 0;
  padding: 0;
  margin: 0;
  min-width: 0;
}
input,
textarea,
select {
  width: 100%;
  min-width: 0;
  box-sizing: border-box;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #c7c7c7;
  font-size: 16px;
  background: #fff;
  resize: vertical;
}
textarea {
  min-height: 96px;
}
.field input:focus,
.field textarea:focus,
.field select:focus {
  outline: 2px solid color-mix(in srgb, var(--brand) 28%, transparent);
  outline-offset: 1px;
  border-color: var(--brand);
}
.field input.invalid {
  border-color: #c62828;
}
.messengers {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.quiz-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 12px;
  align-items: center;
  padding: 14px 16px;
  border-radius: 16px;
  background: #f7f7f5;
  border: 1px solid #eee;
}
.quiz-card > div { min-width: 0; }
.quiz-ico {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  color: #111;
}
.quiz-ico :deep(svg) { width: 22px; height: 22px; }
.quiz-card-device {
  margin: 0;
  font-size: 16px;
  font-weight: 800;
}
.quiz-card-hint {
  margin: 2px 0 0;
  font-size: 13px;
  color: #888;
}
.quiz-card-problem,
.quiz-card-service {
  margin: 4px 0 0;
  font-size: 14px;
  line-height: 1.4;
  color: #29333b;
}
.quiz-card-service { color: var(--dim); }
.quiz-card-edit {
  margin-top: 10px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--brand);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  font-family: inherit;
}
.messengers-label {
  font-size: 14px;
  font-weight: 600;
}
.or {
  margin: 8px 0 0;
  text-align: center;
  font-size: 13px;
  color: #999;
}
.counter {
  align-self: flex-end;
  color: #999;
  font-size: 12px;
}
.channels {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  font-weight: 600;
  font-size: 13px;
}
.channel-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 46px;
  padding: 10px 12px;
  border-radius: 12px;
  background: #f7f7f5;
  border: 0;
  color: #111;
  font-size: 13px;
  font-weight: 700;
}
.channel-link:hover {
  background: color-mix(in srgb, var(--brand) 13%, white);
}
.channel-note {
  margin: 8px 0 0;
  color: #667078;
  font-size: 12px;
  line-height: 1.4;
}
.channel-note-phone {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #16a34a;
  font-weight: 600;
}
.channel-note-phone svg {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
}
.field > span small {
  color: #7a8389;
  font-size: 12px;
  font-weight: 500;
}
.photo-field small {
  color: #666;
  font-size: 12px;
}
.photo-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.photo-field > span:first-child {
  font-size: 14px;
  font-weight: 600;
}
.photo-control {
  position: relative;
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 8px;
  min-height: 44px;
  padding: 10px 14px;
  border: 1px dashed #aeb6bd;
  border-radius: 8px;
  color: #29333b;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color .2s, background .2s, color .2s;
}
.photo-control:hover {
  border-color: var(--brand);
  background: color-mix(in srgb, var(--brand) 5%, white);
  color: var(--brand);
}
.photo-control svg {
  width: 19px;
  height: 19px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.photo-control input {
  position: absolute;
  inset: 0;
  width: 100%;
  padding: 0;
  opacity: 0;
  cursor: pointer;
}
.photo-help { margin-top: -2px; }
.photo-field .photo-error {
  color: #c62828;
  font-weight: 600;
}
.photo-preview {
  width: 96px;
  height: 72px;
  object-fit: cover;
  border: 1px solid #ddd;
  border-radius: 6px;
}
.photo-remove {
  align-self: flex-start;
  border: 0;
  padding: 0;
  background: transparent;
  color: #c62828;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.channels label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 38px;
  padding: 7px 10px;
  border: 1px solid #d8dde0;
  border-radius: 8px;
  color: #4d555b;
  cursor: pointer;
  transition: border-color .2s, background .2s, color .2s;
}
.channels label:hover {
  border-color: #9ca6ad;
}
.channels label.active {
  border-color: var(--brand);
  background: color-mix(in srgb, var(--brand) 7%, white);
  color: var(--brand);
}
.channels input[type="radio"] {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.channels :deep(.si-img) {
  width: 18px;
  height: 18px;
}
.channels :deep(.si) {
  width: 18px;
  height: 18px;
}
.submit {
  width: 100%;
  border-radius: 12px;
  justify-content: center;
  min-height: 54px;
  box-shadow: 0 8px 24px rgba(253, 81, 25, 0.16);
}
.submit:hover:not(:disabled) {
  background: #000;
  box-shadow: none;
  transform: none;
}
.submit:disabled {
  opacity: 0.55;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
  pointer-events: none;
}
.submit-hint {
  margin: -6px 0 0;
  color: #667078;
  font-size: 12px;
  line-height: 1.4;
}
.consent {
  margin-top: 2px;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  color: #555;
  font-size: 12px;
  line-height: 1.5;
  font-weight: 400;
  cursor: pointer;
}
.consent input {
  margin-top: 3px;
  width: 20px;
  height: 20px;
  padding: 0;
  border: 1px solid #888;
  border-radius: 3px;
  flex-shrink: 0;
  accent-color: var(--brand);
  cursor: pointer;
}
.consent a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
}
.ok { color: #0a7; }
.err { color: #c33; }
.hp {
  position: absolute;
  left: -9999px;
  height: 0;
  overflow: hidden;
}
@media (max-width: 980px) {
  .order { padding: 48px 0 56px; scroll-margin-bottom: var(--dock-h); }
  .grid { gap: 42px; }
}
@media (max-width: 880px) {
  .order::before {
    bottom: auto;
    height: 650px;
    background-position: center bottom;
    background-size: cover;
    transform: none;
  }
  .order::after {
    background: linear-gradient(180deg, rgba(250, 250, 248, 0.88) 0%, rgba(250, 250, 248, 0.78) 38%, #f7f7f5 650px);
  }
  .grid { grid-template-columns: 1fr; gap: 24px; }
  .copy { min-height: 0; padding: 0 0 270px; }
  .submit { width: 100%; }
}
@media (max-width: 480px) {
  .order { padding: 36px 0 44px; }
  .order::before {
    height: 540px;
    background-position: center bottom;
    background-size: cover;
    transform: none;
  }
  .order::after {
    background: linear-gradient(180deg, rgba(250, 250, 248, 0.9) 0%, rgba(250, 250, 248, 0.8) 38%, #f7f7f5 540px);
  }
  .copy { padding-bottom: 120px; }
  .soc { gap: 6px; }
  h2 { font-size: 38px; }
  .channels { grid-template-columns: 1fr; gap: 6px; font-size: 12px; }
  .channels label { gap: 4px; min-height: 34px; padding: 5px 8px; border-radius: 6px; }
  .channels :deep(.si-img), .channels :deep(.si) { width: 14px; height: 14px; }
  input, textarea, select { padding: 14px; font-size: 15px; }
}
</style>
