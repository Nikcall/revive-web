<script setup lang="ts">
const { content, pageBySlug } = await useCms()
const page = computed(() => pageBySlug('contacts'))
const s = computed(() => content.value.settings)
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Контакты не найдены' })

usePageSeo({
  title: page.value.seo_title,
  description: page.value.seo_description,
  canonical: page.value.canonical,
})

useBreadcrumb([
  { name: 'Главная', href: '/' },
  { name: 'Контакты', href: '/contacts' },
])

const { public: { siteUrl } } = useRuntimeConfig()
const reqUrl = useRequestURL()
const baseUrl = (siteUrl && !siteUrl.includes('localhost')) ? siteUrl : `${reqUrl.protocol}//${reqUrl.host}`

const set = s.value
const dailyHours = set.hours.match(/^Ежедневно(?: с)?\s+(\d{2}:\d{2})\s*(?:–|-|до)\s*(\d{2}:\d{2})$/i)

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'RepairService',
  '@id': `${baseUrl}/#business`,
  name: set.site_name,
  description: 'Ремонт компьютеров, ноутбуков, смартфонов и планшетов в Сургуте. Стоимость согласуем до начала работ.',
  url: baseUrl,
  image: `${baseUrl}/og.jpg`,
  logo: `${baseUrl}/logo.webp`,
  telephone: set.phone,
  email: set.email,
  priceRange: '₽₽',
  address: {
    '@type': 'PostalAddress',
    ...(set.address ? { streetAddress: set.address } : {}),
    addressLocality: set.city,
    addressRegion: 'ХМАО-Югра',
    addressCountry: 'RU',
  },
  // Координаты мастерской берём из карты на главной (WorkshopMap.vue).
  geo: { '@type': 'GeoCoordinates', latitude: 61.27257, longitude: 73.347182 },
  areaServed: { '@type': 'City', name: set.city },
  ...(dailyHours ? {
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: dailyHours[1],
      closes: dailyHours[2],
    },
  } : {}),
  sameAs: [set.telegram, set.whatsapp, set.vk, set.max, set.maps_2gis, set.maps_yandex].filter(Boolean),
})

const ways = [
  { title: 'Передать лично', text: 'Свяжитесь с нами — согласуем место и время приёма.' },
  { title: 'Забор и доставка', text: 'Можем забрать технику и вернуть после ремонта по Сургуту.' },
  { title: 'Сначала написать', text: 'Опишите устройство — подскажем, как удобнее передать.' },
]
</script>

<template>
  <main v-if="page" class="page">
    <div class="wrap">
      <Breadcrumbs :items="[{ name: 'Главная', href: '/' }, { name: 'Контакты', href: '/contacts' }]" />
      <p class="ol">Контакты</p>
      <h1>Свяжитесь с нами</h1>
      <p class="lead">Подскажем по ремонту, сориентируем по стоимости и договоримся о передаче техники.</p>
      <div class="grid">
        <div class="info">
          <a class="row" :href="s.phone_href">
            <strong>{{ s.phone }}</strong>
            <span>Городской номер · {{ s.hours }}</span>
          </a>
          <a v-if="s.telegram" class="row" :href="s.telegram" target="_blank" rel="nofollow">Написать в Telegram</a>
          <a v-if="s.whatsapp" class="row" :href="s.whatsapp" target="_blank" rel="nofollow">Написать в WhatsApp</a>
          <a v-if="s.max" class="row" :href="s.max" target="_blank" rel="nofollow">Написать в MAX</a>
          <a v-if="s.maps_2gis" class="row" :href="s.maps_2gis" target="_blank" rel="noopener">Отзывы и карточка в 2ГИС</a>
          <a v-if="s.maps_yandex" class="row" :href="s.maps_yandex" target="_blank" rel="noopener">Карточка в Яндекс Картах</a>
          <a class="row" :href="`mailto:${s.email}`">{{ s.email }}</a>
        </div>
        <div class="handover-card">
          <h2>Передача техники</h2>
          <p>Принимаем устройства по предварительной договорённости в Сургуте.</p>
          <p>Напишите или позвоните — согласуем удобное место и время. Также можем организовать забор и доставку.</p>
        </div>
      </div>
      <h2>Как передать технику</h2>
      <ul class="ways">
        <li v-for="way in ways" :key="way.title">
          <strong>{{ way.title }}</strong>
          <span>{{ way.text }}</span>
        </li>
      </ul>
    </div>
  </main>
</template>

<style scoped>
.page { padding: calc(var(--header-h) + 24px) 0 56px; }
.ol {
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 10px;
}
h1 {
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 800;
  letter-spacing: -0.04em;
  margin-bottom: 12px;
}
.lead { max-width: 520px; color: #555; margin-bottom: 32px; line-height: 1.55; }
.grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 24px;
  margin-bottom: 40px;
}
.info { display: grid; gap: 10px; align-content: start; }
.row {
  display: block;
  padding: 14px 16px;
  border-radius: 14px;
  background: #f7f7f5;
  color: inherit;
}
.row strong { display: block; }
.row span { font-size: 13px; color: #777; }
.handover-card {
  padding: 28px;
  border-radius: 20px;
  background: #111;
  color: #fff;
}
.handover-card h2 { margin: 0 0 20px; }
.handover-card p { max-width: 34rem; color: rgba(255,255,255,0.8); line-height: 1.6; }
h2 { font-size: 24px; margin-bottom: 16px; }
.ways {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
}
.ways li {
  padding: 18px;
  border-radius: 16px;
  background: #f7f7f5;
}
.ways strong { display: block; margin-bottom: 6px; }
.ways span { font-size: 14px; color: #666; line-height: 1.45; }
@media (max-width: 880px) {
  .grid, .ways { grid-template-columns: 1fr; }
}
</style>
