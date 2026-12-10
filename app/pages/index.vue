<script setup lang="ts">
const { content, pageBySlug } = await useCms()
const { priceItems } = await useCatalog()
const page = computed(() => pageBySlug('home'))
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Главная не найдена' })

usePageSeo({
  title: page.value.seo_title,
  description: page.value.seo_description,
  canonical: page.value.canonical,
  ogTitle: 'Ремонт компьютеров, ноутбуков и смартфонов в Сургуте — REVIVE',
  ogDescription: 'Ремонт компьютерной и мобильной техники в Сургуте. Диагностика 0 ₽ при ремонте, стоимость согласуем до работ, забор и доставка по городу по согласованию.',
  ogImage: page.value.og_image,
})

const { public: { siteUrl } } = useRuntimeConfig()
const reqUrl = useRequestURL()
const baseUrl = (siteUrl && !siteUrl.includes('localhost')) ? siteUrl : `${reqUrl.protocol}//${reqUrl.host}`

useBreadcrumb([{ name: 'Главная', href: '/' }])

if (content.value.faq?.length) {
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',

    mainEntity: content.value.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  })
}

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'REVIVE',
  url: baseUrl,
})

const settings = content.value.settings
const dailyHours = settings.hours.match(/^Ежедневно(?: с)?\s+(\d{2}:\d{2})\s*(?:–|-|до)\s*(\d{2}:\d{2})$/i)
useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'RepairService',
  '@id': `${baseUrl}/#business`,
  name: settings.site_name || 'REVIVE',
  description: 'Ремонт компьютеров, ноутбуков, смартфонов и планшетов в Сургуте. Стоимость согласуем до начала работ.',
  image: `${baseUrl}/og.jpg`,
  logo: `${baseUrl}/logo.webp`,
  serviceType: 'Ремонт компьютерной и мобильной техники',
  knowsAbout: [
    'Ремонт компьютеров и ноутбуков',
    'Ремонт смартфонов и телефонов',
    'Ремонт планшетов и iPad',
    'Ремонт техники Apple',
    'Компонентный ремонт плат',
  ],
  url: baseUrl,
  priceRange: '₽₽',
  telephone: settings.phone,
  email: settings.email,
  address: {
    '@type': 'PostalAddress',
    addressLocality: settings.city || 'Сургут',
    addressRegion: 'ХМАО-Югра',
    addressCountry: 'RU',
  },
  openingHoursSpecification: dailyHours ? {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    opens: dailyHours[1],
    closes: dailyHours[2],
  } : undefined,
  areaServed: {
    '@type': 'City',
    name: settings.city || 'Сургут',
  },
  sameAs: [
    settings.telegram,
    settings.whatsapp,
    settings.vk,
    settings.maps_2gis,
    settings.maps_yandex,
  ].filter(Boolean),
})
</script>

<template>
  <main v-if="page">
    <PageBlocks
      :blocks="page.blocks"
      :h1="page.h1"
      :services="content.services"
      :prices="content.prices"
      :faq="content.faq"
      :catalog-prices="priceItems"
    />
  </main>
</template>
