<script setup lang="ts">
const { content, pageBySlug } = await useCms()
const { settings: cmsMedia } = await useSiteSettings()
const settings = computed(() => ({
  ...content.value.settings,
  logo_url: cmsMedia.value.logo_url || content.value.settings.logo_url,
}))
const route = useRoute()
const showOrderForm = computed(() => route.path !== '/track')
const showTrackTab = computed(() => route.path !== '/track')
const showVisitInfoAfterOrder = computed(() => {
  const home = pageBySlug('home')
  return route.path === '/' && Boolean(home?.blocks?.some((block) => block.type === 'visit_info' && block.visible !== false))
})
const DeferredOrderForm = defineLazyHydrationComponent('visible', () => import('~/components/OrderForm.vue'))
const DeferredVisitInfo = defineLazyHydrationComponent('visible', () => import('~/components/VisitInfo.vue'))
function scrollToId(id: string) {
  const targetId = id === 'order' && window.innerWidth <= 880 ? 'order-form' : id
  document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

onMounted(() => {
  const hash = window.location.hash.replace('#', '')
  if (hash) {
    requestAnimationFrame(() => scrollToId(hash))
  }
  document.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a[href="#order"], a[href="#quiz"], a[href="#price"], a[href="#services"], a[href="#contacts-block"], a[href="#org"], a[href="#status"], a[href="#about"]')
    if (a) {
      e.preventDefault()
      const id = (a.getAttribute('href') || '').slice(1)
      if (id) scrollToId(id)
    }
  })
})
</script>

<template>
  <Header
    :settings="settings"
    :contacts="settings"
    :nav="settings.nav"
    :cta-text="settings.header_cta_text"
  />
  <slot />
  <LazyTrackTab v-if="showTrackTab" />
  <DeferredOrderForm v-if="showOrderForm" :contacts="settings" />
  <DeferredVisitInfo v-if="showVisitInfoAfterOrder" :settings="settings" />
  <Footer :settings="settings" :contacts="settings" />
  <LazySocialLinks :contacts="settings" />
  <LazyPwaInstall />
  <AppDock :contacts="settings" :nav="settings.nav" />
  <CookieBanner />
</template>
