<script setup lang="ts">
import { ATTR_COOKIE, ATTR_STORAGE } from '#shared/lead-contract'

const consent = useCookie<'accepted' | 'rejected' | null>(
  'revive_cookie_consent',
  {
    default: () => null,
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    path: '/',
  }
)

const reopened = ref(false)
const visible = computed(() => consent.value === null || reopened.value)

function clearAttribution() {
  try { sessionStorage.removeItem(ATTR_STORAGE) } catch { /* unavailable */ }
  const host = window.location.hostname
  const domains = ['', ...(host === 'revive.su' || host.endsWith('.revive.su') ? ['; Domain=.revive.su'] : [])]
  for (const domain of domains) {
    document.cookie = `${ATTR_COOKIE}=; Max-Age=0; Path=/${domain}; SameSite=Lax`
  }
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0]
    if (!name.startsWith('_ym_')) continue
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; Path=/${domain}; SameSite=Lax`
    }
  }
}

function choose(value: 'accepted' | 'rejected') {
  if (value === 'rejected') clearAttribution()
  // Write synchronously before notifying the analytics plugin. The cookie
  // composable also keeps the banner and other components reactive.
  document.cookie = `revive_cookie_consent=${value}; Max-Age=${60 * 60 * 24 * 365}; Path=/; SameSite=Lax`
  consent.value = value
  reopened.value = false
  window.dispatchEvent(new Event('revive:analytics-consent'))
}

function openSettings() { reopened.value = true }

onMounted(() => window.addEventListener('revive:open-analytics-settings', openSettings))
onBeforeUnmount(() => window.removeEventListener('revive:open-analytics-settings', openSettings))
</script>

<template>
  <div v-if="visible" class="cookie" role="dialog" aria-label="Настройки аналитики">
    <p>
      Мы используем cookie для анализа посещений и улучшения сайта. Аналитика включится только с вашего разрешения; без неё сайт тоже работает.
      <NuxtLink to="/privacy">Политика конфиденциальности</NuxtLink>
    </p>
    <div class="cookie-btns">
      <button type="button" class="cookie-reject" @click="choose('rejected')">Без аналитики</button>
      <button type="button" class="cookie-accept" @click="choose('accepted')">Разрешить</button>
      <button v-if="reopened" type="button" class="cookie-close" aria-label="Закрыть настройки аналитики" @click="reopened = false">×</button>
    </div>
  </div>
</template>

<style scoped>
.cookie {
  position: fixed;
  left: 16px;
  right: auto;
  bottom: 16px;
  z-index: 45;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.16);
  padding: 12px 14px;
  display: flex;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  max-width: 410px;
  margin: 0;
}
p {
  font-weight: 600;
  font-size: 13px;
  flex: 1;
}
p a {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 2px;
  font-weight: 600;
}
.cookie-btns {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}
.cookie-accept {
  background: #000;
  color: #fff;
  border: 0;
  border-radius: 30px;
  padding: 12px 18px;
  text-transform: uppercase;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
}
.cookie-reject {
  background: transparent;
  color: #666;
  border: 1px solid #ccc;
  border-radius: 30px;
  padding: 12px 18px;
  text-transform: uppercase;
  font-weight: 700;
  font-size: 12px;
  cursor: pointer;
}
.cookie-reject:hover {
  border-color: #999;
  color: #333;
}
.cookie-close {
  border: 0;
  background: transparent;
  color: #555;
  font-size: 22px;
  cursor: pointer;
}
@media (max-width: 980px) {
  .cookie {
    left: 0;
    right: 0;
    bottom: var(--dock-h, 64px);
    z-index: 40;
    max-width: none;
    max-height: 160px;
    overflow: auto;
    flex-direction: column;
    align-items: stretch;
    border-radius: 16px 16px 0 0;
    padding-bottom: 12px;
  }
  .cookie-btns {
    justify-content: stretch;
  }
  .cookie-btns button {
    flex: 1;
  }
  .cookie-btns .cookie-close { flex: 0 0 32px; }
}
@media (max-width: 480px) {
  .cookie { padding: 10px 12px; gap: 8px; }
  p { font-size: 12px; }
  .cookie-accept, .cookie-reject { padding: 10px 14px; font-size: 11px; }
}
</style>
