<script setup lang="ts">
import { iconSvg } from '~/config/icons'
import { REPAIR_PROCESS_STEPS } from '~/config/repair-process'
import {
  CLIENT_STAGES,
  clientStageIndex,
  clientStageLabel,
  clientStatusDetail,
  clientStatusHint,
} from '~/config/track-status'

const facts = [
  { icon: 'file', title: 'Просто', text: 'Достаточно номера заказа' },
  { icon: 'bell', title: 'Удобно', text: 'Все обновления в одном месте' },
  { icon: 'clock', title: 'Актуально', text: 'Статус меняет мастер по ходу работ' },
  { icon: 'shield', title: 'Прозрачно', text: 'Всегда видно, на каком этапе' },
]

definePageMeta({ layout: 'default' })

usePageSeo({
  title: 'Статус ремонта — REVIVE',
  description: 'Проверьте статус ремонта вашей техники по номеру заявки и телефону.',
})

const orderNumber = ref('')
const phone = ref('')
const loading = ref(false)
const error = ref('')
const order = ref<any>(null)
const lookupAccess = ref('')
const lookupAccessExpiresAt = ref('')
const { content } = await useCms()
const contacts = computed(() => content.value.settings)

const messages = ref<any[]>([])
const chatOpen = ref(false)
const chatInput = ref('')
const chatSending = ref(false)
const chatError = ref('')
const chatScroll = ref<HTMLElement | null>(null)
const chatReadCount = ref(0)
const savedCheck = ref(false)
const copiedNumber = ref(false)
const { load: loadLastOrder, save: saveLastOrder, clear: clearLastOrder } = useLastOrder()
const QUICK_MESSAGES = ['Уточнить срок ремонта', 'Можно забрать технику?', 'Нужна дополнительная информация']

let chatTimer: ReturnType<typeof setInterval> | null = null

const approvalSending = ref(false)
const approvalError = ref('')
const phoneValid = computed(() => phone.value.replace(/\D/g, '').length === 11)

function formatPrice(v: number) {
  return new Intl.NumberFormat('ru-RU').format(v) + ' ₽'
}

function formatTime(dateStr: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function maskPhone(raw: string) {
  let digits = raw.replace(/\D/g, '')
  if (digits.startsWith('8')) digits = `7${digits.slice(1)}`
  if (!digits.startsWith('7') && digits) digits = `7${digits}`
  digits = digits.slice(0, 11)
  const rest = digits.slice(1)
  let result = '+7'
  if (rest.length) result += ` (${rest.slice(0, 3)}`
  if (rest.length >= 3) result += ')'
  if (rest.length > 3) result += ` ${rest.slice(3, 6)}`
  if (rest.length > 6) result += `-${rest.slice(6, 8)}`
  if (rest.length > 8) result += `-${rest.slice(8, 10)}`
  return result
}

function onPhoneInput(event: Event) {
  phone.value = maskPhone((event.target as HTMLInputElement).value)
}

function onOrderNumberInput(event: Event) {
  orderNumber.value = (event.target as HTMLInputElement).value.toUpperCase()
}

function clearSavedLookup() {
  clearLastOrder()
  orderNumber.value = ''
  phone.value = ''
  savedCheck.value = false
  order.value = null
  lookupAccess.value = ''
  lookupAccessExpiresAt.value = ''
  stopChatPolling()
}

async function lookup() {
  error.value = ''
  approvalError.value = ''
  order.value = null
  lookupAccess.value = ''
  lookupAccessExpiresAt.value = ''
  loading.value = true
  messages.value = []
  chatOpen.value = false

  if (!phoneValid.value) {
    error.value = 'Введите телефон полностью, например +7 (900) 123-45-67'
    loading.value = false
    return
  }

  try {
    const data = await $fetch('/api/track', {
      params: { number: orderNumber.value.trim().toUpperCase(), phone: phone.value.trim() },
    })
    if (!(data as any)?.success) {
      error.value = (data as any)?.error || 'Заявка не найдена'
      return
    }
    order.value = (data as any).order
    lookupAccess.value = String((data as any).lookupAccess || '')
    lookupAccessExpiresAt.value = String((data as any).lookupAccessExpiresAt || '')
    saveLastOrder({
      number: orderNumber.value.trim().toUpperCase(),
      phone: phone.value,
      device: String((data as any).order?.device || ''),
      status: String((data as any).order?.status || ''),
      updatedAt: String((data as any).order?.updatedAt || new Date().toISOString()),
    })
    savedCheck.value = true

    if (lookupAccess.value) {
      await fetchMessages()
      chatReadCount.value = messages.value.length
      startChatPolling()
    }
  } catch (e: any) {
    error.value = e?.data?.statusMessage || e?.message || 'Не удалось найти заявку'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const saved = loadLastOrder()
  if (!saved?.number || !saved?.phone) return
  orderNumber.value = saved.number
  phone.value = saved.phone
  savedCheck.value = true
  await lookup()
})

async function renewLookupAccessIfNeeded() {
  if (!lookupAccess.value || Date.parse(lookupAccessExpiresAt.value) > Date.now() + 120_000) return
  const data = await $fetch<any>('/api/track', {
    params: { number: orderNumber.value.trim().toUpperCase(), phone: phone.value.trim() },
  })
  if (!data?.lookupAccess) throw new Error('Доступ к заявке истёк')
  lookupAccess.value = String(data.lookupAccess)
  lookupAccessExpiresAt.value = String(data.lookupAccessExpiresAt || '')
}

async function fetchMessages() {
  if (!lookupAccess.value) return
  try {
    await renewLookupAccessIfNeeded()
    const data = await $fetch('/api/track/messages', {
      headers: { 'x-revive-track-access': lookupAccess.value },
    })
    if ((data as any)?.success) {
      messages.value = (data as any).messages || []
      if (chatOpen.value) chatReadCount.value = messages.value.length
      await nextTick()
      if (chatOpen.value && chatScroll.value) {
        chatScroll.value.scrollTop = chatScroll.value.scrollHeight
      }
    }
  } catch {
    // silent
  }
}

function startChatPolling() {
  stopChatPolling()
  chatTimer = setInterval(fetchMessages, 15000)
}

function stopChatPolling() {
  if (chatTimer) {
    clearInterval(chatTimer)
    chatTimer = null
  }
}

async function sendMessage() {
  const text = chatInput.value.trim()
  if (!text || chatSending.value || !lookupAccess.value) return

  chatSending.value = true
  chatError.value = ''

  try {
    await renewLookupAccessIfNeeded()
    await $fetch('/api/track/messages', {
      method: 'POST',
      headers: { 'x-revive-track-access': lookupAccess.value },
      body: { text },
    })
    chatInput.value = ''
    await fetchMessages()
  } catch (e: any) {
    chatError.value = e?.data?.statusMessage || 'Не удалось отправить'
  } finally {
    chatSending.value = false
  }
}

function toggleChat() {
  chatOpen.value = !chatOpen.value
  if (chatOpen.value) {
    chatReadCount.value = messages.value.length
    fetchMessages()
  }
}

const unreadMessages = computed(() => Math.max(0, messages.value.length - chatReadCount.value))

function useQuickMessage(text: string) {
  chatInput.value = text
}

async function copyOrderNumber() {
  if (!order.value?.number) return
  try {
    await navigator.clipboard.writeText(String(order.value.number))
    copiedNumber.value = true
    window.setTimeout(() => { copiedNumber.value = false }, 1800)
  } catch {
    copiedNumber.value = false
  }
}

function formatLastUpdate(dateStr?: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return ''
  const now = new Date()
  const sameDay = d.toDateString() === now.toDateString()
  const time = d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
  if (sameDay) return `Сегодня, ${time}`
  return d.toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
}

function formatDay(dateStr?: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })
}

const needsApproval = computed(() => order.value?.approval_status === 'pending' && Boolean(lookupAccess.value))
const worksTotal = computed(() => (order.value?.works || []).reduce((sum: number, w: any) => sum + Number(w.price || 0), 0))
const partsTotal = computed(() => (order.value?.parts || []).reduce((sum: number, p: any) => sum + Number(p.price || 0) * Number(p.quantity || 1), 0))
const agreedTotal = computed(() => Number(order.value?.total || 0) || worksTotal.value + partsTotal.value)

async function sendApproval(status: 'approved' | 'rejected') {
  if (!lookupAccess.value || approvalSending.value) return
  approvalSending.value = true
  approvalError.value = ''
  try {
    await renewLookupAccessIfNeeded()
    await $fetch('/api/track/approval', {
      method: 'POST',
      headers: { 'x-revive-track-access': lookupAccess.value },
      body: { status },
    })
    if (order.value) order.value.approval_status = status
  } catch (e: any) {
    approvalError.value = e?.data?.statusMessage || 'Не удалось сохранить решение. Напишите мастеру.'
  } finally {
    approvalSending.value = false
  }
}

onUnmounted(() => stopChatPolling())
</script>

<template>
  <main class="track-page">
    <div class="track-wrap">
      <template v-if="!order">
        <p class="track-eyebrow"><span class="track-dash" aria-hidden="true" />Техника уже в ремонте?</p>
        <h1>Проверьте статус ремонта</h1>
        <p class="track-sub">После приёма техники вы получите номер заказа. По нему можно проверить текущий этап ремонта и сообщения по заказу с телефона или компьютера.</p>
      </template>
      <template v-else>
        <h1>Статус ремонта</h1>
        <p class="track-sub">Проверьте статус, согласованную стоимость и сообщения мастера по номеру заявки и телефону.</p>
      </template>

      <form class="track-form" @submit.prevent="lookup">
        <div class="track-form-title">
          <strong>Введите данные заказа</strong>
          <span>Они указаны в документе о приёме техники</span>
        </div>
        <div class="track-fields">
          <div class="track-field">
            <label for="track-num">Номер заказа</label>
            <input id="track-num" class="ym-disable-keys" :value="orderNumber" type="text" placeholder="Например, R0001" autocapitalize="characters" required @input="onOrderNumberInput" />
          </div>
          <div class="track-field">
            <label for="track-phone">Телефон</label>
            <input id="track-phone" class="ym-disable-keys" :value="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 (900) 123-45-67" required @input="onPhoneInput" />
          </div>
        </div>
        <button class="track-btn" type="submit" :disabled="loading || !phoneValid" :aria-busy="loading">
          {{ loading ? 'Поиск…' : 'Проверить' }}
        </button>
      </form>
      <p v-if="savedCheck" class="track-saved-note">
        Данные проверки сохранены на этом устройстве.
        <button type="button" @click="clearSavedLookup">Очистить</button>
      </p>

      <p v-if="loading" class="sr-only" role="status" aria-live="polite">Проверяем заявку…</p>
      <p v-if="error" class="track-error" role="alert">{{ error }}</p>

      <template v-if="!order && !loading">
        <section class="track-preview" aria-label="Этапы ремонта">
          <div class="track-preview-head">
            <strong>Этапы ремонта</strong>
            <span>От заявки до выдачи</span>
          </div>
          <ol class="track-preview-steps">
            <li v-for="(step, i) in REPAIR_PROCESS_STEPS" :key="step" :class="{ first: i === 0 }">
              <span class="track-preview-dot" aria-hidden="true">{{ String(i + 1).padStart(2, '0') }}</span>
              <strong>{{ step }}</strong>
            </li>
          </ol>
          <p class="track-preview-note">
            <span class="track-preview-info" aria-hidden="true" v-html="iconSvg('info')" />
            Номер заказа и доступ к статусу предоставляются после приёма техники.
          </p>
        </section>
        <ul class="track-facts">
          <li v-for="item in facts" :key="item.title">
            <span class="track-fact-icon" aria-hidden="true" v-html="iconSvg(item.icon)" />
            <span class="track-fact-copy">
              <strong>{{ item.title }}</strong>
              <span>{{ item.text }}</span>
            </span>
          </li>
        </ul>
      </template>

      <div v-if="order" class="track-result ym-hide-content">
        <div class="track-header">
          <div>
            <span class="track-num">Заказ №{{ order.number }}</span>
            <p v-if="order.device && order.device !== '—'" class="track-device">{{ order.device }}</p>
          </div>
          <button class="track-copy-number" type="button" @click="copyOrderNumber">
            {{ copiedNumber ? 'Скопировано' : 'Скопировать номер' }}
          </button>
          <span class="track-status-badge">{{ clientStageLabel(order.status, order.approval_status) }}</span>
        </div>
        <p class="track-status-detail">{{ clientStatusDetail(order.status, order.approval_status) }}</p>
        <p v-if="order.status === 'waiting_parts' && order.waitingPartsUntil" class="track-status-hint">
          Ориентировочное поступление: {{ formatDay(order.waitingPartsUntil) }}
        </p>
        <p class="track-status-hint">{{ clientStatusHint(order.status, order.approval_status) }}</p>

        <div class="track-progress">
          <div
            v-for="(step, i) in CLIENT_STAGES"
            :key="step.id"
            class="track-step"
            :class="{ done: clientStageIndex(order.status, order.approval_status) >= i, active: clientStageIndex(order.status, order.approval_status) === i }"
          >
            <span class="track-dot">{{ String(i + 1).padStart(2, '0') }}</span>
            <span class="track-step-label">{{ step.label }}</span>
          </div>
        </div>

        <p v-if="formatLastUpdate(order.updatedAt)" class="track-updated">
          Последнее обновление · {{ formatLastUpdate(order.updatedAt) }}
        </p>

        <div v-if="needsApproval" class="track-approval">
          <p class="track-approval-title">Требуется ваше согласование</p>
          <p v-if="worksTotal" class="track-approval-line">Ремонт — {{ formatPrice(worksTotal) }}</p>
          <p v-if="partsTotal" class="track-approval-line">Запчасть — {{ formatPrice(partsTotal) }}</p>
          <p v-if="agreedTotal" class="track-approval-total">Итого — {{ formatPrice(agreedTotal) }}</p>
          <div class="track-approval-actions">
            <button class="track-btn" type="button" :disabled="approvalSending" @click="sendApproval('approved')">
              {{ approvalSending ? 'Сохраняем…' : 'Согласовать' }}
            </button>
            <a v-if="contacts.whatsapp" :href="contacts.whatsapp" target="_blank" rel="nofollow">Связаться с мастером</a>
            <button v-else class="track-link-btn" type="button" @click="toggleChat">Связаться с мастером</button>
          </div>
          <p v-if="approvalError" class="track-error">{{ approvalError }}</p>
        </div>

        <div class="track-info">
          <div v-if="order.note" class="track-info-row">
            <span class="track-label">Комментарий мастера</span>
            <span>{{ order.note }}</span>
          </div>
          <div v-if="agreedTotal > 0 && !needsApproval" class="track-info-row track-cost">
            <span class="track-label">Согласованная стоимость</span>
            <span>{{ formatPrice(agreedTotal) }}</span>
          </div>
          <div v-if="order.problem" class="track-info-row">
            <span class="track-label">Описание</span>
            <span>{{ order.problem }}</span>
          </div>
          <div v-if="order.dueDate" class="track-info-row">
            <span class="track-label">Ориентировочный срок</span>
            <span>{{ formatDay(order.dueDate) }}</span>
          </div>
        </div>

        <div v-if="order.works?.length" class="track-section">
          <h3>Выполненные работы</h3>
          <div v-for="w in order.works" :key="w.name" class="track-work">
            <span>{{ w.name }}</span>
            <span v-if="w.price">{{ formatPrice(w.price) }}</span>
          </div>
        </div>

        <div v-if="order.parts?.length" class="track-section">
          <h3>Запчасти</h3>
          <div v-for="p in order.parts" :key="p.name" class="track-work">
            <span>{{ p.name }}{{ p.quantity > 1 ? ` ×${p.quantity}` : '' }}</span>
            <span v-if="p.price">{{ formatPrice(p.price * (p.quantity || 1)) }}</span>
          </div>
        </div>

        <div class="track-contact-actions">
          <span>Нужны уточнения?</span>
          <a :href="contacts.phone_href">Позвонить</a>
          <a v-if="contacts.whatsapp" :href="contacts.whatsapp" target="_blank" rel="nofollow">WhatsApp</a>
          <a v-if="contacts.telegram" :href="contacts.telegram" target="_blank" rel="nofollow">Telegram</a>
          <a v-if="contacts.max" :href="contacts.max" target="_blank" rel="nofollow">MAX</a>
        </div>

        <div v-if="lookupAccess" class="track-chat-toggle">
          <button class="track-btn" type="button" :aria-expanded="chatOpen" aria-controls="track-chat" @click="toggleChat">
            {{ chatOpen ? 'Закрыть чат' : 'Написать мастеру' }}
          </button>
          <span v-if="unreadMessages" class="track-chat-count" aria-label="Новых сообщений">{{ unreadMessages }}</span>
        </div>
      </div>

      <div v-if="chatOpen && lookupAccess" id="track-chat" class="track-chat ym-hide-content">
        <div class="track-chat-header">
          <h3>Чат по заявке</h3>
          <small>Мастер ответит в ближайшее время · обновление каждые 15 секунд</small>
        </div>

        <div class="track-chat-messages" ref="chatScroll" role="log" aria-live="polite" aria-label="Сообщения по заявке">
          <p v-if="!messages.length" class="track-chat-empty">Пока нет сообщений. Напишите первым!</p>
          <div
            v-for="m in messages"
            :key="m.id"
            class="track-chat-msg"
            :class="m.sender === 'staff' ? 'staff' : 'client'"
          >
            <span class="track-chat-sender">{{ m.sender === 'staff' ? 'Мастер' : 'Вы' }}</span>
            <p>{{ m.text }}</p>
            <time>{{ formatTime(m.createdAt || m.createdat) }}</time>
          </div>
        </div>

        <div class="track-chat-quick" aria-label="Быстрые сообщения">
          <button v-for="text in QUICK_MESSAGES" :key="text" type="button" @click="useQuickMessage(text)">
            {{ text }}
          </button>
        </div>

        <form class="track-chat-form" @submit.prevent="sendMessage">
          <input
            v-model="chatInput"
            class="ym-disable-keys"
            type="text"
            placeholder="Сообщение…"
            maxlength="1000"
            :disabled="chatSending"
          />
          <button type="submit" aria-label="Отправить сообщение" :disabled="chatSending || !chatInput.trim()">
            {{ chatSending ? '…' : '→' }}
          </button>
        </form>
        <p v-if="chatError" class="track-chat-error">{{ chatError }}</p>
      </div>
    </div>
  </main>
</template>

<style scoped>
.track-page {
  padding: calc(var(--header-h) + 56px) 24px 96px;
  min-height: 100vh;
  background: linear-gradient(180deg, #fff 0%, #f5f5f2 100%);
}
.track-wrap {
  max-width: 1120px;
  margin: 0 auto;
}
.track-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--brand);
}
.track-dash {
  width: 18px;
  height: 2px;
  background: var(--brand);
}
h1 {
  max-width: 820px;
  font-size: clamp(42px, 5.4vw, 68px);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.08;
  margin-bottom: 12px;
}
.track-sub {
  color: #555;
  line-height: 1.6;
  margin-bottom: 28px;
  max-width: 680px;
  font-size: 17px;
}
.track-preview {
  margin-top: 24px;
  padding: 26px 28px 22px;
  border: 1px solid rgba(20, 20, 20, 0.08);
  border-radius: 22px;
  background: #fff;
  box-shadow: 0 18px 48px rgba(20, 20, 20, 0.06);
}
.track-preview-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 24px;
}
.track-preview-head strong {
  font-size: 18px;
  font-weight: 800;
}
.track-preview-head span {
  color: #888;
  font-size: 13px;
}
.track-preview-steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  margin: 0;
  padding: 0;
}
.track-preview-steps li {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  position: relative;
  min-width: 0;
  text-align: center;
  color: #9a9a9a;
}
.track-preview-steps li:not(:last-child)::after {
  content: '';
  position: absolute;
  left: calc(50% + 22px);
  right: calc(-50% + 22px);
  top: 20px;
  height: 2px;
  background: #e4e4e4;
}
.track-preview-dot {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  border: 1px solid #dedede;
  background: #fff;
  position: relative;
  z-index: 1;
  display: grid;
  place-items: center;
  color: #929292;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.04em;
}
.track-preview-steps li > strong {
  font-size: 13px;
  line-height: 1.25;
}
.track-preview-steps .first { color: #111; }
.track-preview-steps .first .track-preview-dot {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
  box-shadow: 0 0 0 6px rgba(253, 81, 25, 0.1);
}
.track-preview-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin: 22px 0 0;
  padding-top: 16px;
  border-top: 1px solid #eee;
  font-size: 13px;
  line-height: 1.45;
  color: #888;
}
.track-preview-info {
  width: 16px;
  height: 16px;
  margin-top: 1px;
  color: #b0b0b0;
  flex-shrink: 0;
}
.track-preview-info :deep(svg) {
  width: 16px;
  height: 16px;
}
.track-facts {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 16px;
}
.track-facts li {
  display: grid;
  grid-template-columns: 46px minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  min-width: 0;
  min-height: 106px;
  padding: 16px;
  border: 1px solid rgba(20, 20, 20, 0.07);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.78);
  text-align: left;
}
.track-fact-icon {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: var(--soft);
  color: var(--brand);
  display: grid;
  place-items: center;
  margin: 0;
}
.track-fact-icon :deep(svg) { width: 20px; height: 20px; }
.track-fact-copy {
  display: grid;
  align-content: center;
  gap: 4px;
  min-width: 0;
}
.track-fact-copy strong {
  display: block;
  font-size: 15px;
  line-height: 1.2;
}
.track-fact-copy > span {
  display: block;
  color: #777;
  font-size: 13px;
  line-height: 1.4;
}
.track-form {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 18px;
  align-items: end;
  padding: 24px;
  border: 1px solid rgba(20, 20, 20, 0.08);
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 16px 44px rgba(20, 20, 20, 0.06);
}
.track-form-title {
  grid-column: 1 / -1;
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  padding-bottom: 2px;
}
.track-form-title strong {
  font-size: 18px;
  font-weight: 800;
}
.track-form-title span {
  color: #888;
  font-size: 13px;
}
.track-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.track-field label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  margin-bottom: 7px;
  color: #333;
}
.track-field input {
  width: 100%;
  min-height: 54px;
  padding: 14px 16px;
  border: 1px solid #ddd;
  border-radius: 12px;
  font-size: 16px;
  font-family: inherit;
}
.track-field input:focus {
  outline: none;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(253, 81, 25, 0.12);
}
.track-btn {
  align-self: flex-start;
  background: var(--brand);
  color: #fff;
  font-weight: 700;
  font-size: 15px;
  min-width: 180px;
  min-height: 54px;
  padding: 12px 28px;
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: background 0.2s;
}
.track-btn:hover {
  background: #000;
}
.track-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.track-saved-note {
  margin-top: 10px;
  color: #777;
  font-size: 12px;
}
.track-saved-note button {
  margin-left: 6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--brand);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.track-error {
  margin-top: 16px;
  color: #d32f2f;
  font-weight: 600;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.track-result {
  margin-top: 28px;
  border: 1px solid rgba(20, 20, 20, 0.08);
  border-radius: 22px;
  padding: 30px;
  background: #fff;
  box-shadow: 0 18px 48px rgba(20, 20, 20, 0.06);
}
.track-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
  flex-wrap: wrap;
}
.track-num {
  display: block;
  font-weight: 700;
  font-size: 18px;
}
.track-device {
  margin: 4px 0 0;
  font-size: 14px;
  color: #666;
}
.track-status-badge {
  background: var(--brand);
  color: #fff;
  padding: 6px 14px;
  border-radius: 20px;
  font-weight: 600;
  font-size: 14px;
  white-space: nowrap;
}
.track-copy-number {
  border: 1px solid #ddd;
  border-radius: 7px;
  background: #fff;
  color: #555;
  padding: 7px 10px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.track-copy-number:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.track-status-detail {
  margin: -8px 0 6px;
  font-size: 16px;
  font-weight: 700;
}
.track-status-hint {
  margin: 0 0 12px;
  color: #555;
  line-height: 1.5;
}
.track-updated {
  margin: -8px 0 20px;
  font-size: 13px;
  color: #777;
}
.track-approval {
  margin-bottom: 24px;
  padding: 16px 18px;
  border-radius: 12px;
  background: #fff4ef;
  border: 1px solid color-mix(in srgb, var(--brand) 25%, white);
}
.track-approval-title {
  margin: 0 0 8px;
  font-weight: 800;
}
.track-approval-line {
  margin: 0;
  font-size: 14px;
}
.track-approval-total {
  margin: 8px 0 12px;
  font-weight: 800;
}
.track-approval-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.track-approval-actions a,
.track-link-btn {
  color: var(--brand);
  font-weight: 700;
  background: none;
  border: 0;
  padding: 0;
  font: inherit;
  cursor: pointer;
}
.track-cost span:last-child {
  font-weight: 800;
}
.track-progress {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 0;
  margin: 28px 0;
  padding: 22px 14px;
  border-radius: 16px;
  background: #f7f7f5;
}
.track-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  position: relative;
}
.track-step:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 19px;
  left: calc(50% + 19px);
  right: calc(-50% + 19px);
  height: 2px;
  background: #ddd;
}
.track-step.done:not(:last-child)::after {
  background: var(--brand);
}
.track-dot {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: #fff;
  border: 1px solid #d8d8d8;
  z-index: 1;
  margin-bottom: 10px;
  color: #999;
  font-size: 10px;
  font-weight: 800;
}
.track-step.done .track-dot {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}
.track-step.active .track-dot {
  background: var(--brand);
  box-shadow: 0 0 0 6px rgba(253, 81, 25, 0.14);
}
.track-step-label {
  font-size: 12px;
  text-align: center;
  color: #999;
  line-height: 1.2;
}
.track-step.done .track-step-label,
.track-step.active .track-step-label {
  color: #333;
  font-weight: 600;
}
.track-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 24px;
}
.track-info-row {
  display: flex;
  gap: 12px;
}
.track-label {
  min-width: 160px;
  font-weight: 600;
  color: #555;
  flex-shrink: 0;
}
.track-section {
  border-top: 1px solid #eee;
  padding-top: 20px;
  margin-top: 8px;
}
.track-section h3 {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 12px;
  text-transform: uppercase;
  letter-spacing: 0.03em;
}
.track-contact-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 24px;
  padding-top: 20px;
  border-top: 1px solid #eee;
  color: #555;
  font-size: 14px;
}
.track-contact-actions a {
  color: var(--brand);
  font-weight: 700;
}
.track-work {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  font-size: 14px;
}
.track-chat-toggle {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
  border-top: 1px solid #eee;
  padding-top: 20px;
}
.track-chat-count {
  background: var(--brand);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  min-width: 22px;
  height: 22px;
  border-radius: 11px;
  display: grid;
  place-items: center;
  padding: 0 6px;
}
.track-chat {
  margin-top: 24px;
  border: 1px solid #eee;
  border-radius: 12px;
  background: #fff;
  overflow: hidden;
}
.track-chat-header {
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  background: #fafafa;
}
.track-chat-header h3 {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 2px;
}
.track-chat-header small {
  color: #999;
  font-size: 12px;
}
.track-chat-messages {
  max-height: 360px;
  overflow-y: auto;
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.track-chat-empty {
  color: #999;
  text-align: center;
  padding: 24px 0;
  font-size: 14px;
}
.track-chat-quick {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  padding: 0 16px 12px;
}
.track-chat-quick button {
  border: 1px solid #ddd;
  border-radius: 999px;
  background: #fff;
  color: #555;
  padding: 6px 10px;
  font: inherit;
  font-size: 12px;
  cursor: pointer;
}
.track-chat-quick button:hover {
  border-color: var(--brand);
  color: var(--brand);
}
.track-chat-msg {
  max-width: 80%;
  padding: 10px 14px;
  border-radius: 12px;
  font-size: 14px;
  line-height: 1.5;
}
.track-chat-msg.client {
  align-self: flex-end;
  background: var(--brand);
  color: #fff;
  border-bottom-right-radius: 4px;
}
.track-chat-msg.staff {
  align-self: flex-start;
  background: #f0f0f0;
  color: #222;
  border-bottom-left-radius: 4px;
}
.track-chat-sender {
  display: block;
  font-size: 11px;
  font-weight: 700;
  margin-bottom: 4px;
  opacity: 0.7;
}
.track-chat-msg p {
  margin: 0;
}
.track-chat-msg time {
  display: block;
  font-size: 10px;
  opacity: 0.6;
  margin-top: 4px;
  text-align: right;
}
.track-chat-form {
  display: flex;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid #eee;
}
.track-chat-form input {
  flex: 1;
  padding: 10px 14px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
}
.track-chat-form input:focus {
  outline: none;
  border-color: var(--brand);
}
.track-chat-form button {
  width: 44px;
  height: 44px;
  border: none;
  border-radius: 8px;
  background: var(--brand);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s;
}
.track-chat-form button:hover:not(:disabled) {
  background: #000;
}
.track-chat-form button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.track-chat-error {
  padding: 0 16px 12px;
  color: #d32f2f;
  font-size: 13px;
}
@media (max-width: 600px) {
  .track-preview { padding: 20px 18px; }
  .track-preview-head { align-items: flex-start; flex-direction: column; gap: 3px; margin-bottom: 20px; }
  .track-preview-steps { grid-template-columns: 1fr; }
  .track-preview-steps li {
    display: grid;
    grid-template-columns: 42px 1fr;
    align-items: center;
    gap: 14px;
    min-height: 62px;
    text-align: left;
  }
  .track-preview-steps li:not(:last-child)::after {
    left: 20px;
    right: auto;
    top: 42px;
    width: 2px;
    height: 20px;
  }
  .track-preview-steps li > strong { font-size: 14px; }
  .track-facts { grid-template-columns: 1fr 1fr; }
  .track-fields {
    grid-template-columns: 1fr;
  }
  .track-info-row {
    flex-direction: column;
    gap: 2px;
  }
  .track-label {
    min-width: 0;
  }
  .track-step-label {
    font-size: 13px;
  }
  .track-progress { grid-template-columns: 1fr; padding: 16px 18px; }
  .track-step {
    display: grid;
    grid-template-columns: 38px 1fr;
    align-items: center;
    justify-items: start;
    gap: 14px;
    min-height: 58px;
  }
  .track-step:not(:last-child)::after {
    top: 38px;
    left: 18px;
    right: auto;
    width: 2px;
    height: 20px;
  }
  .track-dot { margin: 0; }
  .track-step-label { text-align: left; }
  .track-chat-msg {
    max-width: 90%;
  }
}
@media (max-width: 980px) {
  .track-page {
    padding: calc(var(--header-h) + 20px) 16px 24px;
  }
  .track-facts { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 480px) {
  .track-page {
    padding: calc(var(--header-h) + 16px) 16px 16px;
  }
  .track-sub { margin-bottom: 20px; font-size: 14px; }
  .track-form { grid-template-columns: 1fr; padding: 18px; }
  .track-form-title { align-items: flex-start; flex-direction: column; gap: 3px; }
  .track-btn { width: 100%; }
  .track-facts { grid-template-columns: 1fr; gap: 8px; }
  .track-facts li { min-height: 82px; padding: 12px 14px; }
  .track-fact-icon { width: 44px; height: 44px; }
  .track-result { padding: 20px 16px; }
}
</style>
