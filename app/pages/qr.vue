<script setup lang="ts">
import type { CmsQrLink } from '~/types/cms'

definePageMeta({ layout: 'qr' })

const { content, pageBySlug } = await useCms()
const page = computed(() => pageBySlug('qr'))
const linkOrder = ['whatsapp', 'telegram', 'telegram-bot', 'vk', 'max', 'site']
const links = computed(() => {
  const settings = content.value.settings
  const call = settings.phone_href
    ? [{
        id: 'phone',
        label: 'Позвонить',
        href: settings.phone_href,
        external: false,
      } satisfies CmsQrLink]
    : []
  const rest = (content.value.qr_links || []).filter((link) => link.id !== 'phone')
  const ranked = [
    ...linkOrder.flatMap((id) => rest.filter((link) => link.id === id)),
    ...rest.filter((link) => !linkOrder.includes(link.id)),
  ]
  return [...call, ...ranked]
})
const hub = computed(() => (page.value?.blocks || []).find((b) => b.type === 'qr_hub'))
const route = useRoute()
const displayTitle = computed(() => String(hub.value?.heading || 'Связаться с REVIVE'))
const displayIntro = computed(() => String(hub.value?.intro || 'Выберите удобный способ связи. Подскажем по ремонту техники и стоимости работ.'))

if (!page.value) {
  throw createError({ statusCode: 404, statusMessage: 'Страница не найдена' })
}

usePageSeo({
  title: page.value.seo_title,
  description: page.value.seo_description,
  canonical: page.value.canonical,
  robots: 'noindex, nofollow',
})

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'] as const

function queryVal(key: string) {
  const raw = route.query[key]
  if (Array.isArray(raw)) return String(raw[0] || '')
  return raw ? String(raw) : ''
}

function hrefFor(link: CmsQrLink) {
  if (/^(https?:|tel:|mailto:)/i.test(link.href)) return link.href

  const utm: Record<string, string> = {}
  for (const key of UTM_KEYS) {
    const fromPage = queryVal(key)
    const fromLink = String(link[key] || '')
    const val = fromPage || fromLink
    if (val) utm[key] = val
  }

  if (link.external) return link.href

  const url = new URL(link.href, 'https://revive.su')
  for (const [key, val] of Object.entries(utm)) url.searchParams.set(key, val)
  return `${url.pathname}${url.search}`
}

function iconFor(link: CmsQrLink) {
  if (link.id === 'telegram-bot') return 'telegram'
  if (link.id === 'phone') return 'phone'
  if (['telegram', 'whatsapp', 'vk', 'max'].includes(link.id)) return link.id
  return ''
}

function hintFor(link: CmsQrLink) {
  if (link.id === 'phone') return content.value.settings.phone || 'Городской номер'
  const hints: Record<string, string> = {
    site: 'Услуги, цены и заявка',
    telegram: 'Написать мастеру',
    'telegram-bot': 'Быстрый ответ в боте',
    vk: 'Сообщения сообщества',
    whatsapp: 'Открыть чат',
    max: 'Написать в мессенджере',
  }
  return hints[link.id] || 'Открыть ссылку'
}

</script>

<template>
  <main v-if="page" class="qr">
    <div class="qr-content">
      <header class="qr-brand">
        <img
          class="logo"
          :src="String(hub?.logo || '/images/qr-icon.png')"
          :alt="content.settings.site_name"
          width="120"
          height="120"
        />
        <span>Сервисный центр<br />Сургут</span>
      </header>

      <section class="qr-copy">
        <p class="eyebrow">Ремонт техники в Сургуте</p>
        <h1><BrandText :text="displayTitle" /></h1>
        <p class="sub">{{ displayIntro }}</p>
      </section>

      <nav class="qr-links" aria-label="Способы связи с REVIVE">
        <a
          v-for="link in links"
          :key="link.id"
          :class="['qr-link', `qr-link--${link.id}`]"
          :href="hrefFor(link)"
          :target="link.external ? '_blank' : undefined"
          :rel="link.external ? 'nofollow noopener' : undefined"
        >
          <span class="link-icon" aria-hidden="true">
            <SocialIcon v-if="iconFor(link)" :name="iconFor(link)" variant="glyph" />
            <svg v-else viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" />
              <path d="M3.5 12h17M12 3c2.3 2.5 3.5 5.5 3.5 9S14.3 18.5 12 21M12 3C9.7 5.5 8.5 8.5 8.5 12s1.2 6.5 3.5 9" />
            </svg>
          </span>
          <span class="link-copy">
            <strong>{{ link.label }}</strong>
            <small>{{ hintFor(link) }}</small>
          </span>
          <svg class="link-arrow" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M5 12h14m-6-6 6 6-6 6" />
          </svg>
        </a>
      </nav>

      <p class="qr-footnote">REVIVE · ремонт техники в Сургуте</p>
    </div>
  </main>
</template>

<style scoped>
.qr {
  min-height: 100vh;
  padding: 40px 24px 30px;
  background: #f7f7f5;
  color: #0c0c0c;
}
.qr-content {
  width: min(100%, 560px);
  margin: 0 auto;
}
.qr-brand {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}
.logo {
  width: 86px;
  height: 86px;
  object-fit: contain;
}
.qr-brand > span {
  color: #656565;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.09em;
  line-height: 1.5;
  text-align: right;
  text-transform: uppercase;
}
.qr-copy {
  padding: 34px 0 28px;
}
.eyebrow {
  margin: 0 0 14px;
  color: var(--brand);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
h1 {
  margin: 0;
  font-size: clamp(34px, 5vw, 48px);
  font-weight: 900;
  line-height: 1.07;
  letter-spacing: -0.04em;
}
h1 :deep(.brand-re) {
  color: var(--brand);
}
.sub {
  max-width: 470px;
  margin: 14px 0 0;
  color: #5f5f5f;
  font-size: 15px;
  line-height: 1.6;
}
.qr-links {
  display: grid;
  gap: 9px;
}
.qr-link {
  display: grid;
  grid-template-columns: 28px minmax(0, 1fr) 20px;
  align-items: center;
  gap: 17px;
  min-width: 0;
  min-height: 68px;
  padding: 12px 18px;
  border: 1px solid #e4e4e1;
  border-radius: 13px;
  background: #fff;
  color: #101010;
  text-align: left;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s, transform 0.2s, box-shadow 0.2s;
}
.qr-link:hover,
.qr-link:focus-visible,
.qr-link:active {
  transform: translateY(-2px);
  border-color: var(--brand);
  background: var(--brand);
  color: #fff;
  box-shadow: 0 8px 22px rgba(253, 81, 25, 0.18);
}
.qr-link:focus-visible {
  outline: 2px solid #111;
  outline-offset: 2px;
}
.qr-link--phone {
  min-height: 78px;
  margin-bottom: 5px;
  border-color: #111;
  background: #111;
  color: #fff;
}
.link-icon {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
}
.link-icon :deep(.si),
.link-icon svg {
  width: 23px;
  height: 23px;
}
.link-icon svg {
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.link-copy {
  display: grid;
  gap: 2px;
  min-width: 0;
}
.link-copy strong {
  font-size: 15px;
  font-weight: 700;
  line-height: 1.3;
}
.link-copy small {
  color: #777;
  font-size: 12px;
  line-height: 1.35;
}
.qr-link--phone .link-copy small {
  color: #bdbdbd;
}
.qr-link:hover .link-copy small,
.qr-link:focus-visible .link-copy small,
.qr-link:active .link-copy small {
  color: rgba(255, 255, 255, 0.9);
}
.link-arrow {
  width: 20px;
  height: 20px;
  color: #8b8b8b;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.qr-link--phone .link-arrow {
  color: #fff;
}
.qr-link:hover .link-arrow,
.qr-link:focus-visible .link-arrow,
.qr-link:active .link-arrow {
  color: #fff;
}
.qr-link--site {
  margin-top: 9px;
  background: transparent;
}
.qr-footnote {
  margin: 28px 0 0;
  color: #999;
  font-size: 11px;
  text-align: center;
}
@media (max-width: 480px) {
  .qr { padding: 22px 16px 26px; }
  .logo { width: 72px; height: 72px; }
  .qr-copy { padding: 27px 0 23px; }
  h1 { font-size: 35px; }
  .sub { font-size: 14px; }
  .qr-link { min-height: 66px; padding: 11px 15px; }
  .qr-link--phone { min-height: 73px; }
}
@media (prefers-reduced-motion: reduce) {
  .qr-link { transition: none; }
  .qr-link:hover { transform: none; }
}
</style>
