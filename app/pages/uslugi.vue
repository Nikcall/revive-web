<script setup lang="ts">
import { SERVICE_CATALOG } from '~/config/devices'

const deviceArt: Record<string, string> = {
  smartphone: '/images/media/device-phone-samsung-v2.webp',
  iphone: '/images/media/device-iphone.webp',
  tablet: '/images/media/device-tablet-v2.webp',
  ipad: '/images/media/device-ipad.webp',
  notebook: '/images/media/device-laptop-v2.webp',
  macbook: '/images/media/device-macbook-v2.webp',
  pc: '/images/media/device-pc-tower-v2.webp',
  monoblock: '/images/media/device-pc.webp',
}

usePageSeo({
  title: 'Ремонт техники в Сургуте — устройства — REVIVE',
  description: 'Выберите устройство: смартфоны, iPhone, ноутбуки, MacBook, компьютеры, планшеты и ПО. Ориентир по стоимости после описания неисправности.',
  canonical: '/uslugi',
})
useBreadcrumb([
  { name: 'Главная', href: '/' },
  { name: 'Услуги', href: '/uslugi' },
])

const { public: { siteUrl } } = useRuntimeConfig()
const reqUrl = useRequestURL()
const baseUrl = (siteUrl && !siteUrl.includes('localhost')) ? siteUrl : `${reqUrl.protocol}//${reqUrl.host}`

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: 'Услуги ремонта техники REVIVE в Сургуте',
  itemListElement: SERVICE_CATALOG.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.title,
    url: `${baseUrl}${item.href}`,
  })),
})
</script>

<template>
  <main class="page">
    <div class="wrap">
      <Breadcrumbs :items="[{ name: 'Главная', href: '/' }, { name: 'Услуги', href: '/uslugi' }]" />
      <p class="ol">Услуги</p>
      <h1>Выберите устройство</h1>
      <p class="lead">Покажем типовые неисправности и ориентировочную стоимость ремонта.</p>
      <div class="grid">
        <NuxtLink v-for="item in SERVICE_CATALOG" :key="item.id" class="card" :to="item.href">
          <strong>{{ item.title }}</strong>
          <span>{{ item.hint }}</span>
          <img :src="deviceArt[item.id] || item.image" :alt="`Ремонт ${item.title} в Сургуте`" width="280" height="180" loading="lazy" />
        </NuxtLink>
      </div>
      <div class="ask">
        <div>
          <p class="ask-title">Не нашли нужное устройство?</p>
          <p>Напишите нам — подскажем, можем ли помочь.</p>
        </div>
        <a class="btn-outline" href="/#order">Задать вопрос</a>
      </div>
    </div>
  </main>
</template>

<style scoped>
.page { padding: calc(var(--header-h) + 24px) 0 64px; }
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
.lead { color: #555; margin-bottom: 32px; max-width: 560px; line-height: 1.55; }
.grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
}
.card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  background: #f7f7f5;
  border: 1px solid #eee;
  color: inherit;
  min-height: 220px;
}
.card img {
  width: 100%;
  height: 136px;
  padding: 12px 18px;
  margin-top: auto;
  object-fit: contain;
}
.card strong { padding: 14px 16px 4px; font-size: 18px; }
.card span { padding: 0 16px 16px; font-size: 13px; color: #777; }
.card:hover { border-color: #ddd; }
.ask {
  margin-top: 28px;
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: center;
  padding: 18px 20px;
  border-radius: 18px;
  background: #f7f7f5;
}
.ask-title { font-weight: 800; margin-bottom: 4px; }
.ask p { color: #666; font-size: 14px; }
@media (max-width: 980px) {
  .grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .card { min-width: 0; min-height: 188px; border-radius: 16px; }
  .card strong { padding: 14px 12px 4px; font-size: 15px; }
  .card span { padding: 0 12px; font-size: 11px; line-height: 1.4; }
  .card img { height: 104px; padding: 12px; }
  .ask { flex-direction: column; align-items: stretch; }
}
</style>
