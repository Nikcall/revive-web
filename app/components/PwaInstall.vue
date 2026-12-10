<script setup lang="ts">
const HINT_KEY = 'revive_pwa_hint'
const deferred = ref<any>(null)
const visible = ref(false)
const ios = ref(false)

const cookieConsent = useCookie<'accepted' | 'rejected' | null>('revive_cookie_consent', {
  default: () => null,
  sameSite: 'lax',
  path: '/',
})

function dismissed() {
  if (!import.meta.client) return true
  try {
    return localStorage.getItem(HINT_KEY) === '1'
  } catch {
    return false
  }
}

function hide() {
  visible.value = false
  try { localStorage.setItem(HINT_KEY, '1') } catch { /* ignore */ }
}

function isStandalone() {
  return window.matchMedia('(display-mode: standalone)').matches
    || Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
}

async function install() {
  if (!deferred.value) return
  deferred.value.prompt()
  await deferred.value.userChoice
  deferred.value = null
  hide()
}

onMounted(() => {
  if (isStandalone() || dismissed()) return
  // The custom install prompt is intended only for the compact mobile UI.
  // On desktop it needlessly suppresses Chrome's native banner and logs a
  // diagnostic message despite the install flow never being shown.
  if (!window.matchMedia('(max-width: 980px)').matches) return
  const ua = window.navigator.userAgent
  ios.value = /iphone|ipad|ipod/i.test(ua) && !(window as Window & { MSStream?: unknown }).MSStream
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    deferred.value = event
    ios.value = false
    visible.value = cookieConsent.value !== null
  })
  if (ios.value && cookieConsent.value !== null) visible.value = true
})

watch(cookieConsent, (value) => {
  if (value && (deferred.value || ios.value) && !dismissed() && !isStandalone()) visible.value = true
})
</script>

<template>
  <div v-if="visible" class="install">
    <p v-if="ios">Добавить <BrandText text="REVIVE" /> на экран: Поделиться → На экран «Домой»</p>
    <p v-else>Добавить <BrandText text="REVIVE" /> на экран — статус заказа как в приложении</p>
    <button v-if="!ios" type="button" class="go" @click="install">Добавить</button>
    <button type="button" class="skip" @click="hide">{{ ios ? 'Понятно' : 'Позже' }}</button>
  </div>
</template>

<style scoped>
.install {
  display: none;
}
@media (max-width: 980px) {
  .install {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: calc(var(--dock-h, 64px) + 8px);
    z-index: 54;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 12px;
    border: 1px solid var(--border);
    border-radius: 14px;
    background: #fff;
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
    font-size: 13px;
    font-weight: 600;
    line-height: 1.35;
  }
}
p { flex: 1; margin: 0; }
.go, .skip {
  border: 0;
  background: none;
  font: inherit;
  font-weight: 800;
  cursor: pointer;
  white-space: nowrap;
}
.go { color: var(--brand); }
.skip { color: #888; }
</style>
