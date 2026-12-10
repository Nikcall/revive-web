<script setup lang="ts">
import type { CmsContacts, CmsNavItem } from '~/types/cms'

const props = defineProps<{
  contacts: CmsContacts
  nav: CmsNavItem[]
}>()

const route = useRoute()
const more = ref(false)
// The order section sits after the status block. Link to the form itself so
// the mobile dock always lands on the fields, including after a route change.
const orderHref = computed(() => (route.path === '/' ? '#order-form' : '/#order-form'))
const services = computed(() => props.nav.find((item) => item.children?.length)?.children || [])

function isActive(path: string) {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

function closeMore() {
  more.value = false
}

watch(() => route.fullPath, closeMore)
</script>

<template>
  <nav class="dock" aria-label="Основное меню">
    <NuxtLink class="item" to="/" :class="{ active: isActive('/') && !route.hash.startsWith('#order') }">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg>
      Главная
    </NuxtLink>
    <NuxtLink class="item" to="/prices" :class="{ active: isActive('/prices') }">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10v18l-2.5-1.4L12 21l-2.5-1.4L7 21z"/><path d="M10 8h4M10 12h4"/></svg>
      Цены
    </NuxtLink>
    <a class="cta" :href="orderHref" aria-label="Оставить заявку">
      <span>+</span>
      Заявка
    </a>
    <NuxtLink class="item" to="/track" :class="{ active: isActive('/track') }">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/></svg>
      Статус
    </NuxtLink>
    <button class="item" type="button" :class="{ active: more }" :aria-expanded="more" @click="more = !more">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 7h14M5 12h14M5 17h14"/></svg>
      Ещё
    </button>
  </nav>

  <div v-if="more" class="sheet" role="dialog" aria-label="Ещё">
    <button class="veil" type="button" aria-label="Закрыть" @click="closeMore" />
    <div class="panel">
      <p class="panel-title">Быстрые действия</p>
      <a class="row" :href="contacts.phone_href" @click="closeMore">Позвонить</a>
      <a v-if="contacts.whatsapp" class="row" :href="contacts.whatsapp" target="_blank" rel="nofollow" @click="closeMore">WhatsApp</a>
      <a v-if="contacts.telegram" class="row" :href="contacts.telegram" target="_blank" rel="nofollow" @click="closeMore">Telegram</a>
      <a v-if="contacts.max" class="row" :href="contacts.max" target="_blank" rel="nofollow" @click="closeMore">MAX</a>
      <NuxtLink class="row" to="/contacts" @click="closeMore">Контакты</NuxtLink>
      <NuxtLink class="row" to="/track" @click="closeMore">Статус ремонта</NuxtLink>
      <a class="row" href="/#about" @click="closeMore">О нас</a>
      <a class="row" href="/#org" @click="closeMore">Для бизнеса</a>
      <p class="panel-title">Услуги</p>
      <NuxtLink v-for="item in services" :key="item.href" class="row" :to="item.href" @click="closeMore">{{ item.label }}</NuxtLink>
    </div>
  </div>
</template>

<style scoped>
.dock {
  display: none;
}
@media (max-width: 980px) {
  .dock {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 55;
    display: grid;
    grid-template-columns: 1fr 1fr 1.15fr 1fr 1fr;
    align-items: end;
    gap: 2px;
    padding: 6px 8px calc(8px + env(safe-area-inset-bottom, 0px));
    background: rgba(255, 255, 255, 0.96);
    border-top: 1px solid var(--border);
    backdrop-filter: blur(12px);
  }
}
.item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-height: 44px;
  padding: 4px 2px 2px;
  border: 0;
  background: none;
  color: #777;
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.01em;
  cursor: pointer;
}
.item svg {
  width: 22px;
  height: 22px;
}
.item.active { color: var(--brand); }
.cta {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  margin-top: -18px;
  color: var(--brand);
  font-size: 10px;
  font-weight: 800;
}
.cta span {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
  font-size: 28px;
  line-height: 1;
  box-shadow: 0 8px 20px var(--glow);
}
.sheet {
  position: fixed;
  inset: 0;
  z-index: 60;
}
.veil {
  position: absolute;
  inset: 0;
  border: 0;
  background: rgba(0, 0, 0, 0.35);
}
.panel {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  max-height: 72vh;
  overflow: auto;
  padding: 18px 18px calc(24px + env(safe-area-inset-bottom, 0px));
  border-radius: 20px 20px 0 0;
  background: #fff;
}
.panel-title {
  margin: 12px 0 6px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dim);
}
.panel-title:first-child { margin-top: 0; }
.row {
  display: flex;
  align-items: center;
  min-height: 46px;
  border-bottom: 1px solid var(--border);
  font-size: 16px;
  font-weight: 600;
}
</style>
