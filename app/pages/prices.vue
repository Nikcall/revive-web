<script setup lang="ts">
import { iconSvg } from '~/config/icons'

const { content, pageBySlug } = await useCms()
const { priceItems } = await useCatalog()
const page = computed(() => pageBySlug('prices'))
if (!page.value) throw createError({ statusCode: 404, statusMessage: 'Страница цен не найдена' })

usePageSeo({
  title: page.value.seo_title,
  description: page.value.seo_description,
  canonical: page.value.canonical,
  ogImage: '/images/media/diagnostics.jpg',
})

useBreadcrumb([
  { name: 'Главная', href: '/' },
  { name: 'Цены', href: '/prices' },
])

const { public: { siteUrl } } = useRuntimeConfig()
const reqUrl = useRequestURL()
const baseUrl = (siteUrl && !siteUrl.includes('localhost')) ? siteUrl : `${reqUrl.protocol}//${reqUrl.host}`

const catalogCategories = computed(() => {
  const byCategory = new Map<string, number>()
  for (const item of priceItems.value) {
    const amount = item.price_fixed ?? item.price_from
    if (amount == null || amount <= 0) continue
    const prev = byCategory.get(item.category_name)
    if (prev == null || amount < prev) {
      byCategory.set(item.category_name, amount)
    }
  }
  return [...byCategory.entries()].map(([name, lowPrice]) => ({
    '@type': 'Offer',
    name: `Ремонт: ${name}`,
    priceCurrency: 'RUB',
    lowPrice,
    priceSpecification: {
      '@type': 'PriceSpecification',
      minPrice: lowPrice,
      priceCurrency: 'RUB',
    },
  }))
})

if (catalogCategories.value.length) {
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Цены на ремонт техники в Сургуте — REVIVE',
    url: `${baseUrl}/prices`,
    itemListElement: catalogCategories.value,
  })
}

if (content.value.faq?.length) {
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.value.faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  })
}

const proofs = [
  { icon: 'diag', title: 'Диагностика 0 ₽ при ремонте', text: 'При отказе — 1 500 ₽, если иное не указано.' },
  { icon: 'price', title: 'Согласование стоимости', text: 'Стоимость согласуем до начала работ.' },
  { icon: 'file', title: 'Документы по заказу', text: 'Все работы и гарантия указаны в документах.' },
  { icon: 'warranty', title: 'Гарантия', text: 'Обычно до 6 месяцев, точный срок — в документах.' },
]
</script>

<template>
  <main v-if="page" class="page">
    <section class="hero">
      <div class="wrap hero-grid">
        <div>
          <p class="ol">Цены</p>
          <h1>Прозрачные цены на ремонт техники</h1>
          <p class="lead">
            Ниже — ориентировочная стоимость популярных услуг. Точная цена зависит от модели устройства и характера неисправности.
            Проведём диагностику и согласуем стоимость перед ремонтом.
          </p>
        </div>
        <figure class="shot">
          <img src="/images/media/diagnostics.jpg" alt="Диагностика устройства в мастерской REVIVE" width="720" height="480" />
          <p class="hint">
            <strong>Сначала диагностика, потом ремонт</strong>
            Работы начинаем только после согласования.
          </p>
        </figure>
      </div>
    </section>

    <CatalogPrices :items="priceItems" layout="page" />

    <section class="proofs">
      <div class="wrap">
        <ul>
          <li v-for="item in proofs" :key="item.title">
            <span class="icon" aria-hidden="true" v-html="iconSvg(item.icon)" />
            <strong>{{ item.title }}</strong>
            <span>{{ item.text }}</span>
          </li>
        </ul>
        <div class="ask">
          <div>
            <p class="ask-title">Не нашли нужную услугу?</p>
            <p>Напишите нам — рассчитаем стоимость под вашу задачу.</p>
          </div>
          <a class="btn-outline" href="#order">Задать вопрос</a>
        </div>
      </div>
    </section>

    <FAQ :items="content.faq" />
  </main>
</template>

<style scoped>
.page { padding-top: var(--header-h); }
.hero { padding: 34px 0 36px; }
.hero-grid {
  display: grid;
  grid-template-columns: 1fr 0.9fr;
  gap: 40px;
  align-items: center;
}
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
  line-height: 1.1;
  margin-bottom: 16px;
}
.lead {
  max-width: 520px;
  font-size: 16px;
  line-height: 1.6;
  color: #555;
}
.shot {
  margin: 0;
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  background: #eee;
}
.shot img {
  width: 100%;
  height: 286px;
  object-fit: cover;
  object-position: center 30%;
  display: block;
}
.hint {
  position: absolute;
  left: 16px;
  bottom: 16px;
  max-width: 240px;
  padding: 12px 14px;
  border-radius: 14px;
  background: rgba(20, 20, 20, 0.78);
  color: #fff;
  font-size: 13px;
  line-height: 1.4;
}
.hint strong { display: block; margin-bottom: 4px; }
.proofs {
  padding: 12px 0 54px;
  background: #f6f6f4;
}
.proofs ul {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-bottom: 16px;
}
.proofs li {
  display: grid;
  grid-template-columns: 42px 1fr;
  grid-template-rows: auto auto;
  align-content: center;
  column-gap: 12px;
  height: 136px;
  box-sizing: border-box;
  padding: 16px;
  border: 1px solid #e4e4e1;
  border-radius: 17px;
  background: #fff;
}
.icon {
  grid-row: 1 / span 2;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: #fff0ea;
  color: var(--brand);
  display: grid;
  place-items: center;
}
.icon :deep(svg) { width: 20px; height: 20px; }
.proofs strong {
  display: block;
  font-size: 14px;
  line-height: 1.25;
}
.proofs li > span:last-child {
  margin-top: 3px;
  font-size: 13px;
  color: #777;
  line-height: 1.4;
}
.ask {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 22px;
  border-radius: 18px;
  background: #171717;
  color: #fff;
}
.ask-title { font-weight: 800; margin-bottom: 4px; }
.ask p { color: rgba(255, 255, 255, 0.66); font-size: 14px; }
.ask .ask-title { color: #fff; }
.ask .btn-outline {
  flex: 0 0 auto;
  border-color: var(--brand);
  background: var(--brand);
  color: #fff;
}
.page :deep(.faq) { padding: 76px 0; }
@media (max-width: 880px) {
  .hero-grid { grid-template-columns: 1fr; }
  .proofs ul { grid-template-columns: 1fr 1fr; }
  .ask { flex-direction: column; align-items: stretch; }
}
@media (max-width: 560px) {
  .hero { padding: 24px 0 28px; }
  h1 { font-size: 36px; }
  .lead { font-size: 15px; }
  .proofs ul { grid-template-columns: 1fr; }
  .proofs li { height: 132px; }
  .shot img { height: 200px; }
  .hint { left: 12px; right: 12px; bottom: 12px; max-width: none; }
  .page :deep(.faq) { padding: 58px 0; }
}
</style>
