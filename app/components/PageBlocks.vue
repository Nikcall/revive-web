<script setup lang="ts">
import type { CmsBlock, CmsCase, CmsFaq, CmsHomepage, CmsPrice, CmsService } from '~/types/cms'
import type { CatalogPrice } from '#shared/catalog'
import { catalogPriceLabel, matchesLanding } from '#shared/catalog'

const props = defineProps<{
  blocks: CmsBlock[]
  h1?: string
  services: CmsService[]
  prices: CmsPrice[]
  faq: CmsFaq[]
  serviceSlug?: string
  catalogPrices?: CatalogPrice[]
  showAllPrices?: boolean
}>()

const { content } = await useCms()
const { settings: cmsMedia } = await useSiteSettings()
const { cases: featuredCases } = await useCases({ featured: true, limit: 6 })
const DeferredTrackCta = defineLazyHydrationComponent('visible', () => import('~/components/TrackCta.vue'))
const DeferredServices = defineLazyHydrationComponent('visible', () => import('~/components/Services.vue'))
const DeferredAdvantages = defineLazyHydrationComponent('visible', () => import('~/components/Advantages.vue'))
const DeferredBeforeAfter = defineLazyHydrationComponent('visible', () => import('~/components/BeforeAfter.vue'))
const DeferredReviews = defineLazyHydrationComponent('visible', () => import('~/components/Reviews.vue'))
const DeferredPromo = defineLazyHydrationComponent('visible', () => import('~/components/Promo.vue'))
const DeferredPriceTable = defineLazyHydrationComponent('visible', () => import('~/components/PriceTable.vue'))
const DeferredRepairSteps = defineLazyHydrationComponent('visible', () => import('~/components/RepairSteps.vue'))
const DeferredAbout = defineLazyHydrationComponent('visible', () => import('~/components/About.vue'))
const DeferredB2bHelp = defineLazyHydrationComponent('visible', () => import('~/components/B2bHelp.vue'))
const DeferredFAQ = defineLazyHydrationComponent('visible', () => import('~/components/FAQ.vue'))

const DEFAULT_ADVANTAGES = [
  { title: 'Диагностика 0 ₽ при ремонте', text: 'При отказе — по тарифу категории', icon: 'check' },
  { title: 'До 6 мес', text: 'Гарантия на ремонт', icon: 'lock' },
  { title: 'Забор и доставка по Сургуту', text: 'По предварительному согласованию', icon: 'pin' },
  { title: 'Без скрытых платежей', text: 'Цена фиксируется до начала', icon: 'shield' },
]

const CARE_ITEMS = [
  {
    title: 'Согласование стоимости до ремонта',
    text: 'Стоимость ремонта и необходимых запчастей известна заранее. Дополнительные работы — только после вашего согласия.',
  },
  {
    title: 'Диагностика перед ремонтом',
    text: 'Сначала определяем причину неисправности. При дальнейшем ремонте диагностика — 0 ₽.',
  },
  {
    title: 'Статус ремонта онлайн',
    text: 'После приёма техники текущий этап ремонта можно проверить на сайте.',
  },
  {
    title: 'Гарантия на выполненные работы',
    text: 'Срок зависит от вида ремонта и комплектующих и фиксируется в документах.',
  },
]

const visible = computed(() => (props.blocks || []).filter((b) => b.visible !== false))

function floatingCards(): CmsHomepage['floating_cards'] {
  return [
    { name: 'Ноутбуки', price: 'Ремонт и обслуживание', icon: 'laptop', href: '/remont-noutbukov' },
    { name: 'Смартфоны', price: 'Диагностика и ремонт', icon: 'phone', href: '/remont-smartfonov' },
    { name: 'Компьютеры', price: 'Ремонт и модернизация', icon: 'pc', href: '/remont-kompyuterov' },
    { name: 'Apple', price: 'iPhone · MacBook · iPad', icon: 'iphone', href: '/remont-iphone' },
  ]
}

function heroFrom(block: CmsBlock): CmsHomepage {
  return {
    hero_chip_label: String(block.chip_label || 'Ремонт техники'),
    hero_chip_city: String(block.chip_city || 'Сургут'),
    hero_line1_prefix: String(block.line1_prefix || 'Ремонт компьютеров,'),
    hero_line1_accent: String(block.line1_accent || ''),
    hero_line2_prefix: String(block.line2_prefix || 'ноутбуков и'),
    hero_line2_typed: String(block.line2_typed || 'смартфонов'),
    hero_line2_suffix: String(block.line2_suffix || ''),
    tagline: String(block.tagline || 'Найдём причину неисправности, согласуем стоимость и только после этого приступим к ремонту.'),
    cta_primary_text: String(block.cta_primary_text || 'Узнать стоимость'),
    cta_primary_href: String(block.cta_primary_href || '#services'),
    cta_secondary_text: String(block.cta_secondary_text || 'Оставить заявку'),
    cta_secondary_href: String(block.cta_secondary_href || '#order'),
    core_title: String(block.core_title || 'REVIVE'),
    core_subtitle: String(block.core_subtitle || 'РЕМОНТ ТЕХНИКИ'),
    stats: (block.stats as CmsHomepage['stats']) || [],
    floating_cards: floatingCards(),
    marquee: (block.marquee as string[]) || [],
    advantages: DEFAULT_ADVANTAGES,
  }
}

function tablePrices(_block: CmsBlock) {
  const catalog = (props.catalogPrices || []).filter((item) => matchesLanding(item, props.serviceSlug))
  const catalogLandings = new Set(catalog.map((item) => item.landing_path || `/${item.service_slug}`))
  const catalogSlugs = new Set(catalog.map((item) => item.service_slug))
  const fromCatalog = catalog.map((item) => ({
    category: item.category_name || item.service_name,
    device_type: item.service_slug,
    group: item.group || item.service_name,
    name: item.name,
    price_label: catalogPriceLabel(item),
    price_min: item.price_type === 'free' ? 0 : item.price_fixed ?? item.price_from ?? null,
    sort: item.sort,
    urgent_multiplier: 1.3,
  }))
  const fromSeed = pricesForService(props.prices, props.serviceSlug)
    .filter((p) => {
      const seedLanding = `/${p.service_slug || ''}`
      return !catalogSlugs.has(p.service_slug || '') && !catalogLandings.has(seedLanding)
    })
    .map((p) => {
      const serviceName = props.services.find((s) => s.slug === p.service_slug)?.name || p.group
      return {
        category: p.category || serviceName,
        device_type: p.service_slug || '',
        group: p.group,
        name: p.name,
        price_label: formatPrice(p.price_from, p.price_to),
        price_min: p.price_from,
        sort: p.sort,
        urgent_multiplier: p.urgent_multiplier || 1.3,
      }
    })
  return [...fromCatalog, ...fromSeed]
}

function aboutImages(block: CmsBlock) {
  if (cmsMedia.value.workshop.length) return cmsMedia.value.workshop
  return (block.images as string[]) || [
    '/images/workshop/laptop.jpg',
    '/images/workshop/about-board-measure.jpg',
    '/images/workshop/about-microscope.jpg',
  ]
}

function repairCaseItems(block: CmsBlock) {
  const fromCms = (featuredCases.value || [])
    .filter((item) => item.before_image && item.after_image)
    .slice(0, 3)
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      text: item.result || item.problem,
      before_url: item.before_image,
      after_url: item.after_image,
      tags: item.tags,
      price_label: '',
      href: `/cases/${item.slug}`,
    }))
  if (fromCms.length) return fromCms
  return (block.items as CmsCase[]) || []
}

function stepsOf(block: CmsBlock) {
  const defaults = [
    { title: 'Заявка', text: 'Позвоните или оставьте заявку на сайте. Коротко расскажите, что случилось с техникой — уточним детали и договоримся, как её передать.', icon: '/images/icons/step-1.svg' },
    { title: 'Диагностика', text: 'Проверим устройство, определим причину неисправности и необходимый объём работ.', icon: '/images/icons/step-2.svg' },
    { title: 'Согласование', text: 'Сообщим результаты диагностики, стоимость и сроки ремонта. Приступим к работе только после вашего согласия.', icon: '/images/icons/step-3.svg' },
    { title: 'Ремонт и выдача', text: 'Устраним неисправность и проверим устройство после ремонта. Когда техника будет готова, сообщим об этом и согласуем удобный способ передачи.', icon: '/images/icons/step-4.svg' },
  ]
  const raw = (block.steps as { title: string; text: string; icon?: string }[]) || defaults
  return raw.map((step, i) => ({ ...(defaults[i] || {}), ...step }))
}
</script>

<template>
  <template v-for="(block, i) in visible" :key="i">
    <template v-if="block.type === 'hero'">
      <Hero :home="heroFrom(block)" :h1="h1 || 'Ремонт компьютеров, ноутбуков и смартфонов в Сургуте'" />
      <MyRepair />
    </template>
    <LazyQuizCalculator
      v-else-if="block.type === 'quiz' && !visible.some((item) => item.type === 'device_picker')"
      :catalog-prices="catalogPrices"
      :preset-device="serviceSlug"
    />
    <DevicePicker v-else-if="block.type === 'device_picker'" :catalog-prices="catalogPrices" />
    <DeferredTrackCta v-else-if="block.type === 'track_cta'" class="defer-section" />
    <ClientOnly v-else-if="block.type === 'popular_services'">
      <LazyPopularServices :slug="serviceSlug" :catalog-prices="catalogPrices" />
    </ClientOnly>
    <template v-else-if="block.type === 'service_advantages'">
      <DeferredServices v-if="block.show_catalog" class="defer-section" :services="services" />
      <DeferredAdvantages
        v-else
        class="defer-section"
        :title="block.variant === 'care' ? 'Почему нас выбирают' : undefined"
        :compact="block.variant !== 'care'"
        :items="block.variant === 'care' ? CARE_ITEMS : DEFAULT_ADVANTAGES"
          photo="/images/media/diagnostics-hero-v2.png"
      />
    </template>
    <DeferredBeforeAfter v-else-if="block.type === 'repair_cases'" class="defer-section" :cases="repairCaseItems(block)" />
    <DeferredReviews v-else-if="block.type === 'reviews'" class="defer-section" :reviews="(block.items as any) || []" />
    <DeferredPromo
      v-else-if="block.type === 'cta'"
      class="defer-section"
      :promos="[{
        title: String(block.title || ''),
        subtitle: String(block.subtitle || ''),
        cta_text: String(block.cta_text || 'Оставить заявку'),
        cta_href: String(block.cta_href || '#order'),
        badge: String(block.badge || ''),
        image: String(block.image || ''),
        active: true,
      }]"
    />
    <DeferredPriceTable
      v-else-if="block.type === 'price_table'"
      class="defer-section"
      :catalog-prices="catalogPrices"
      :service-slug="serviceSlug"
      :show-all="Boolean(showAllPrices)"
    />
    <DeferredRepairSteps
      v-else-if="block.type === 'text_image' && block.variant === 'steps'"
      class="defer-section"
      :eyebrow="String(block.eyebrow || '')"
      :title="String(block.title || 'Как проходит ремонт')"
      :steps="stepsOf(block)"
      :cover-title="String(block.cover_title || 'Решим любые проблемы — от настройки до сложного ремонта')"
      :cover-image="String(block.cover_image || '/images/covers/steps.jpg')"
      :quote="String(block.quote || 'Мы дорожим доверием каждого клиента. Если вы уже пользовались нашими услугами, будем очень признательны за пару слов о вашем опыте. Отправьте отзыв на service@revive.su или напишите в удобный для вас мессенджер. Спасибо, что помогаете нам совершенствоваться!')"
    />
    <DeferredAbout
      v-else-if="block.type === 'text_image'"
      class="defer-section"
      :eyebrow="String(block.eyebrow || 'О мастерской')"
      :title="String(block.title || 'Ремонтируем технику и объясняем всё по делу')"
      :html="String(block.html || '')"
      :intro="Array.isArray(block.intro) ? block.intro as string[] : []"
      :approach-title="String(block.approach_title || '') || undefined"
      :approach="Array.isArray(block.approach) ? block.approach as { title: string; text: string }[] : []"
      :devices-title="String(block.devices_title || '') || undefined"
      :devices="Array.isArray(block.devices) ? block.devices as { title: string; text: string; href?: string; parts?: { label: string; href: string }[] }[] : []"
      :devices-note="String(block.devices_note || '') || undefined"
      :task-title="String(block.task_title || '') || undefined"
      :task="String(block.task || '') || undefined"
      :finale="String(block.finale || 'Диагностика, аккуратный ремонт и понятный процесс от приёма техники до её выдачи.')"
      :images="aboutImages(block)"
    />
    <DeferredB2bHelp
      v-else-if="block.type === 'b2b'"
      class="defer-section"
      :title="String(block.title || '')"
      :text="String(block.subtitle || block.text || '')"
      :paragraphs="Array.isArray(block.paragraphs) ? block.paragraphs as string[] : []"
      :cta-text="String(block.cta_text || 'Для организаций')"
      :cta-href="String(block.cta_href || '') || undefined"
    />
    <DeferredFAQ v-else-if="block.type === 'faq'" class="defer-section" :items="faq" />
  </template>
</template>
