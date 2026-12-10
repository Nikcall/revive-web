<script setup lang="ts">
import type { CmsContacts } from '~/types/cms'

const props = defineProps<{ contacts: CmsContacts }>()
const open = ref(false)
const showTop = ref(false)
const root = ref<HTMLElement | null>(null)
const route = useRoute()
const { contacts } = props
const cookieConsent = useCookie<'accepted' | 'rejected' | null>('revive_cookie_consent', {
  default: () => null,
  sameSite: 'lax',
  path: '/',
})
const aboveCookie = computed(() => cookieConsent.value === null)
const showTrack = computed(() => route.path !== '/track')

const socialItems = computed(() => {
  const items = [
    { name: 'telegram', href: contacts.telegram, label: 'Telegram' },
    { name: 'whatsapp', href: contacts.whatsapp, label: 'WhatsApp' },
    { name: 'vk', href: contacts.vk, label: 'VK' },
  ]
  if (contacts.max) {
    items.push({ name: 'max', href: contacts.max, label: 'MAX' })
  }
  return items.filter((item) => item.href)
})

function onScroll() {
  showTop.value = (window.scrollY || document.documentElement.scrollTop) > 200
}

function toTop() {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
  open.value = false
}

function onDocClick(event: MouseEvent) {
  if (!open.value) return
  const target = event.target as Node | null
  if (target && root.value?.contains(target)) return
  open.value = false
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') open.value = false
}

watch(() => route.fullPath, () => {
  open.value = false
})

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('click', onDocClick)
  window.addEventListener('keydown', onKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('click', onDocClick)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="root" class="fab" :class="{ 'above-cookie': aboveCookie, open }">
    <button
      v-show="showTop"
      class="top-btn"
      type="button"
      aria-label="Наверх"
      @click="toTop"
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 14l6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <Transition name="fab-list">
      <div v-if="open" class="fab-panel" role="menu" aria-label="Написать и проверить статус">
        <a
          v-for="item in socialItems"
          :key="item.name"
          class="fab-row"
          :class="item.name"
          :href="item.href"
          target="_blank"
          rel="nofollow"
          role="menuitem"
        >
          <SocialIcon :name="item.name" variant="glyph" />
          <span>{{ item.label }}</span>
        </a>
        <NuxtLink
          v-if="showTrack"
          class="fab-row track"
          to="/track"
          role="menuitem"
          @click="open = false"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
          </svg>
          <span>Статус ремонта</span>
        </NuxtLink>
        <button
          v-if="showTop"
          class="fab-row top"
          type="button"
          role="menuitem"
          @click="toTop"
        >
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 14l6-6 6 6" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span>Наверх</span>
        </button>
      </div>
    </Transition>
    <button
      class="fab-btn"
      :class="{ open }"
      type="button"
      :aria-label="open ? 'Закрыть' : 'Написать'"
      :aria-expanded="open"
      @click.stop="open = !open"
    >
      <SocialIcon :name="open ? 'close' : 'write'" />
    </button>
  </div>
</template>

<style scoped>
.fab {
  position: fixed;
  right: 16px;
  bottom: calc(16px + env(safe-area-inset-bottom, 0px));
  z-index: 48;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}
.fab-btn {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 0;
  background: #fff;
  color: #111;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.16);
  cursor: pointer;
  padding: 14px;
  display: grid;
  place-items: center;
}
.fab-btn :deep(.si) {
  width: 28px;
  height: 28px;
  transition: transform 0.3s;
}
.fab-btn.open :deep(.si) {
  transform: rotate(135deg);
}
.fab-panel {
  min-width: 220px;
  background: #fff;
  border: 1px solid var(--border);
  border-radius: 16px;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.16);
  overflow: hidden;
}
.fab-row {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 48px;
  padding: 10px 16px;
  border: 0;
  background: #fff;
  color: inherit;
  font: inherit;
  font-size: 15px;
  font-weight: 600;
  text-align: left;
  cursor: pointer;
}
.fab-row + .fab-row {
  border-top: 1px solid var(--border);
}
.fab-row:hover {
  background: #f7f7f7;
}
.fab-row :deep(.si),
.fab-row svg {
  width: 22px;
  height: 22px;
  flex-shrink: 0;
}
.fab-row.telegram { color: #1d98dc; }
.fab-row.whatsapp { color: #25d366; }
.fab-row.vk { color: #0077ff; }
.fab-row.max { color: #111; }
.fab-row.track {
  color: var(--brand);
}
.fab-row.top {
  color: #111;
}

.fab-list-enter-active,
.fab-list-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}
.fab-list-enter-from,
.fab-list-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.96);
}

.top-btn {
  width: 48px;
  height: 48px;
  border: 0;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
  box-shadow: 0 8px 24px var(--glow);
  cursor: pointer;
  display: grid;
  place-items: center;
}
.top-btn svg {
  width: 22px;
  height: 22px;
}
.top-btn:hover {
  transform: translateY(-2px);
}
.fab.above-cookie {
  bottom: calc(196px + env(safe-area-inset-bottom, 0px));
}
@media (max-width: 980px) {
  .fab {
    right: 16px;
    bottom: calc(var(--dock-h) + 16px);
    z-index: 54;
  }
  .fab.above-cookie {
    bottom: calc(var(--dock-h) + 172px);
  }
  .fab-btn,
  .fab-panel { display: none; }
}
@media (max-width: 480px) {
  .fab {
    right: 12px;
    bottom: calc(var(--dock-h) + 12px);
  }
  .fab.above-cookie {
    bottom: calc(var(--dock-h) + 172px);
  }
  .fab-btn { width: 52px; height: 52px; padding: 13px; }
  .fab-btn :deep(.si) { width: 24px; height: 24px; }
  .top-btn { width: 44px; height: 44px; }
  .top-btn svg { width: 20px; height: 20px; }
  .fab-panel { min-width: 200px; }
  .fab-row { min-height: 46px; font-size: 14px; }
}
</style>
