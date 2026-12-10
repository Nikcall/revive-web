<script setup lang="ts">
import type { CmsContacts, CmsNavItem, CmsSettings } from '~/types/cms'

defineProps<{
  settings: CmsSettings
  contacts: CmsContacts
  nav: CmsNavItem[]
  ctaText: string
}>()

const open = ref(false)
const openSub = ref('')
const { reachGoal } = useAnalytics()
const route = useRoute()
const orderHref = computed(() => (route.path === '/track' || route.path === '/qr' ? '/#order' : '#order'))

function hrefPath(href: string) {
  return href.split('#')[0] || '/'
}

function hrefHash(href: string) {
  const index = href.indexOf('#')
  return index >= 0 ? href.slice(index) : ''
}

function isServicePath(path: string) {
  return path.startsWith('/remont-') || path === '/ustanovka-po' || path === '/dopolnitelnye-uslugi' || path === '/chistka-noutbuka'
}

function navGroups(children?: CmsNavItem[]) {
  const groups: { name: string; items: CmsNavItem[] }[] = []
  for (const child of children || []) {
    const name = child.group || ''
    const last = groups[groups.length - 1]
    if (last && last.name === name) last.items.push(child)
    else groups.push({ name, items: [child] })
  }
  return groups
}

function isCurrentHref(href: string) {
  const path = hrefPath(href)
  const hash = hrefHash(href)
  if (hash) return route.path === path && route.hash === hash
  return route.path === path
}

function isCurrentItem(item: CmsNavItem): boolean {
  if (item.children?.length) {
    return isCurrentHref(item.href) || item.children.some(isCurrentItem) || isServicePath(route.path)
  }
  return isCurrentHref(item.href)
}

function closeMenu() {
  open.value = false
  openSub.value = ''
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

function trackContact(channel: string) {
  reachGoal('contact_click', { channel })
}

function onNavClick(event: MouseEvent, item: CmsNavItem) {
  if (item.children && open.value) {
    event.preventDefault()
    openSub.value = openSub.value === item.label ? '' : item.label
    return
  }
  if (!item.children) open.value = false
}
</script>

<template>
  <header class="hdr">
    <div class="hdr-bar">
      <a href="/" class="logo">
        <img :src="settings.logo_url" :alt="settings.site_name" width="196" height="47" />
      </a>
      <nav id="site-navigation" class="hdr-nav" :class="{ open }">
        <ul>
          <li
            v-for="item in nav"
            :key="item.label"
            class="nav-item"
            @mouseenter="item.children && (openSub = item.label)"
            @mouseleave="openSub = ''"
          >
            <a
              :href="item.href"
              :aria-haspopup="item.children ? 'true' : undefined"
              :aria-expanded="item.children ? openSub === item.label : undefined"
              :aria-current="isCurrentItem(item) ? 'page' : undefined"
              @click="onNavClick($event, item)"
            >
              {{ item.label }}
              <svg v-if="item.children" class="nav-caret" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
            </a>
            <ul v-if="item.children" class="sub" :class="{ show: openSub === item.label }">
              <li v-for="group in navGroups(item.children)" :key="group.name || 'main'" class="sub-col">
                <p v-if="group.name" class="sub-label">{{ group.name }}</p>
                <ul>
                  <li v-for="child in group.items" :key="child.href">
                    <a
                      :href="child.href"
                      :aria-current="isCurrentHref(child.href) ? 'page' : undefined"
                      @click="open = false"
                    >{{ child.label }}</a>
                  </li>
                </ul>
              </li>
            </ul>
          </li>
        </ul>
        <div class="hdr-mobile-extra">
          <a :href="contacts.phone_href" @click="trackContact('phone')">{{ contacts.phone }}</a>
          <div class="hdr-mobile-social">
            <a v-if="contacts.telegram" :href="contacts.telegram" target="_blank" rel="nofollow" aria-label="Telegram" @click="trackContact('telegram')">
              <SocialIcon name="telegram" variant="glyph" />
            </a>
            <a v-if="contacts.whatsapp" :href="contacts.whatsapp" target="_blank" rel="nofollow" aria-label="WhatsApp" @click="trackContact('whatsapp')">
              <SocialIcon name="whatsapp" variant="glyph" />
            </a>
            <a v-if="contacts.vk" :href="contacts.vk" target="_blank" rel="nofollow" aria-label="VK" @click="trackContact('vk')">
              <SocialIcon name="vk" variant="glyph" />
            </a>
            <a v-if="contacts.max" :href="contacts.max" target="_blank" rel="nofollow" aria-label="MAX" @click="trackContact('max')">
              <SocialIcon name="max" variant="glyph" />
            </a>
          </div>
          <a class="hdr-cta" :href="orderHref" @click="open = false">Оставить заявку</a>
        </div>
      </nav>
      <div class="hdr-contacts">
        <a class="hdr-phone" :href="contacts.phone_href" @click="trackContact('phone')">{{ contacts.phone }}</a>
        <div class="hdr-social">
          <a v-if="contacts.telegram" :href="contacts.telegram" target="_blank" rel="nofollow" aria-label="Написать в Telegram" @click="trackContact('telegram')">
            <SocialIcon name="telegram" variant="glyph" />
          </a>
          <a v-if="contacts.whatsapp" :href="contacts.whatsapp" target="_blank" rel="nofollow" aria-label="Написать в WhatsApp" @click="trackContact('whatsapp')">
            <SocialIcon name="whatsapp" variant="glyph" />
          </a>
          <a v-if="contacts.max" :href="contacts.max" target="_blank" rel="nofollow" aria-label="Написать в MAX" @click="trackContact('max')">
            <SocialIcon name="max" variant="glyph" />
          </a>
        </div>
      </div>
      <div class="hdr-end">
        <a class="hdr-cta" :href="orderHref">Оставить заявку</a>
      </div>
      <div class="hdr-quick">
        <a class="hdr-quick-contact" :href="contacts.phone_href" aria-label="Позвонить" @click="trackContact('phone')">
          <SocialIcon name="phone" variant="glyph" />
        </a>
        <a
          v-if="contacts.whatsapp"
          class="hdr-quick-contact hdr-quick-whatsapp"
          :href="contacts.whatsapp"
          target="_blank"
          rel="nofollow"
          aria-label="Написать в WhatsApp"
          @click="trackContact('whatsapp')"
        >
          <SocialIcon name="whatsapp" variant="glyph" />
        </a>
        <a
          v-if="contacts.max"
          class="hdr-quick-contact"
          :href="contacts.max"
          target="_blank"
          rel="nofollow"
          aria-label="Написать в MAX"
          @click="trackContact('max')"
        >
          <SocialIcon name="max" variant="glyph" />
        </a>
      </div>
      <button class="burger" type="button" aria-label="Меню" aria-controls="site-navigation" :aria-expanded="open" @click="open = !open">
        <span /><span /><span />
      </button>
    </div>
  </header>
</template>

<style scoped>
.hdr {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  background: #fff;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  padding-top: env(safe-area-inset-top, 0px);
}
.hdr-bar {
  display: flex;
  align-items: center;
  gap: 20px;
  height: var(--header-h);
  max-width: 1240px;
  margin: 0 auto;
  padding: 0 24px;
}
.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  z-index: 2;
}
.logo img {
  width: 240px;
  height: auto;
  display: block;
}
.hdr-nav {
  flex: 1;
  min-width: 0;
}
.hdr-nav > ul {
  list-style: none;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 2px;
}
.nav-item {
  position: relative;
}
.hdr-nav a {
  display: block;
  padding: 8px 12px;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: 0;
  position: relative;
  white-space: nowrap;
  text-align: center;
}
.hdr-nav > ul > li > a {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.nav-caret {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}
.hdr-nav > ul > li > a::after {
  content: '';
  position: absolute;
  left: 12px;
  right: 12px;
  bottom: 4px;
  height: 1px;
  background: var(--brand);
  opacity: 0;
  transition: 0.3s;
}
.hdr-nav > ul > li > a:hover::after,
.hdr-nav > ul > li > a[aria-expanded='true']::after,
.hdr-nav > ul > li > a[aria-current='page']::after {
  opacity: 1;
}
.sub a[aria-current='page'] {
  color: var(--brand);
}
.sub {
  display: none;
  position: absolute;
  top: 100%;
  left: 50%;
  transform: translateX(-30%);
  background: #fff;
  min-width: 560px;
  padding: 16px 12px 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  z-index: 20;
  list-style: none;
  gap: 8px 20px;
}
.nav-item:hover .sub,
.sub.show {
  display: flex;
}
.sub-col {
  flex: 1;
  min-width: 150px;
}
.sub-col ul {
  list-style: none;
}
.sub-label {
  padding: 0 12px 8px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--dim);
  text-align: left;
}
.sub a {
  font-size: 14px;
  text-transform: none;
  font-weight: 500;
  padding: 7px 12px;
  white-space: normal;
  text-align: left;
}
.sub a:hover {
  color: var(--brand);
}
.hdr-end {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.hdr-contacts {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-left: 14px;
  border-left: 1px solid #e8e8e8;
  flex-shrink: 0;
}
.hdr-phone {
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  color: #171717;
}
.hdr-social {
  display: flex;
  align-items: center;
  gap: 5px;
}
.hdr-social a {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--soft);
  color: var(--brand);
}
.hdr-social :deep(.si-img),
.hdr-social :deep(.si) {
  width: 16px;
  height: 16px;
}
.hdr-cta {
  background: var(--brand);
  color: #fff !important;
  font-weight: 700;
  font-size: 14px;
  padding: 10px 18px;
  border-radius: 999px;
  transition: background 0.2s;
  text-align: center;
  line-height: 1.2;
  min-height: 40px;
  display: inline-flex;
  align-items: center;
}
.hdr-cta:hover {
  background: #e04518;
}
.hdr-mobile-extra {
  display: none;
}
.hdr-quick {
  display: none;
}
.burger {
  display: none;
  width: 44px;
  height: 36px;
  border: 0;
  background: none;
  flex-direction: column;
  justify-content: space-between;
  cursor: pointer;
  position: relative;
  z-index: 3;
  margin-left: auto;
  padding: 8px 6px;
  flex-shrink: 0;
}
.burger span {
  display: block;
  width: 100%;
  height: 2px;
  background: #000;
}
@media (max-width: 1180px) {
  .hdr-bar { gap: 14px; }
  .logo img { width: 215px; }
  .hdr-nav a {
    font-size: 14px;
    padding: 8px 9px;
  }
}
@media (max-width: 980px) {
  .hdr-bar {
    gap: 10px;
    padding: 0 16px;
  }
  .logo img {
    width: 182px;
  }
  .hdr-contacts { display: none; }
  .hdr-end {
    display: none;
  }
  .hdr-quick {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
  }
  .hdr-quick-contact {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--soft);
    color: var(--brand);
  }
  .hdr-quick-contact :deep(.si-img),
  .hdr-quick-contact :deep(.si) {
    width: 19px;
    height: 19px;
  }
  .burger {
    display: none;
  }
  .hdr-nav {
    display: none;
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: #fff;
    border-bottom: 1px solid rgba(0, 0, 0, 0.08);
    flex: none;
  }
  .hdr-nav.open {
    display: block;
  }
  .hdr-nav > ul {
    flex-direction: column;
    align-items: center;
    padding: 8px 0;
  }
  .sub {
    position: static;
    transform: none;
    box-shadow: none;
    min-width: 0;
    padding: 0 0 8px;
    flex-direction: column;
    text-align: center;
    gap: 4px;
  }
  .sub-label { text-align: center; padding-top: 8px; }
  .hdr-mobile-extra {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 12px 16px 24px;
    font-size: 16px;
  }
  .hdr-mobile-extra .hdr-cta {
    width: 100%;
    text-align: center;
    padding: 14px 18px;
    font-size: 15px;
  }
  .hdr-mobile-social {
    display: flex;
    gap: 12px;
  }
  .hdr-mobile-social a {
    display: flex;
    color: #555;
  }
  .hdr-mobile-social :deep(.si-img) {
    width: 20px;
    height: 20px;
  }
  .hdr-mobile-social :deep(.si) {
    width: 20px;
    height: 20px;
  }
  .hdr-mobile-social a {
    padding: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}
@media (max-width: 480px) {
  .hdr-bar { gap: 8px; }
  .logo img { width: 164px; }
  .hdr-quick-contact { width: 36px; height: 36px; }
}
</style>
