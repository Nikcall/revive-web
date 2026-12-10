import type { CatalogService, CatalogPrice } from '#shared/catalog'
import type { PriceType } from '#shared/services-prices'
import localPriceFile from '../../cms/seed/service-price-v4.json'

/**
 * Mapping CRM-категорий → страниц сайта.
 * Ключ — точное имя категории в service-price-v4.json.
 * Значение — slug страницы (совпадает с файлом в app/pages/).
 */
const CATEGORY_LANDING: Record<string, { slug: string; landing: string; serviceName: string }> = {
  'Смартфоны (Samsung, Xiaomi, Android)': {
    slug: 'remont-smartfonov',
    landing: '/remont-smartfonov',
    serviceName: 'Ремонт смартфонов',
  },
  'Планшеты Android': {
    slug: 'remont-planshetov',
    landing: '/remont-planshetov',
    serviceName: 'Ремонт планшетов',
  },
  'ПО / Windows / macOS': {
    slug: 'ustanovka-po',
    landing: '/ustanovka-po',
    serviceName: 'Установка и настройка ПО',
  },
  iPhone: {
    slug: 'remont-iphone',
    landing: '/remont-iphone',
    serviceName: 'Ремонт iPhone',
  },
  iPad: {
    slug: 'remont-ipad',
    landing: '/remont-ipad',
    serviceName: 'Ремонт iPad',
  },
  MacBook: {
    slug: 'remont-noutbukov',
    landing: '/remont-noutbukov',
    serviceName: 'Ремонт ноутбуков',
  },
  iMac: {
    slug: 'remont-imac',
    landing: '/remont-imac',
    serviceName: 'Ремонт iMac',
  },
  Ноутбуки: {
    slug: 'remont-noutbukov',
    landing: '/remont-noutbukov',
    serviceName: 'Ремонт ноутбуков',
  },
  'Системные блоки / ПК': {
    slug: 'remont-kompyuterov',
    landing: '/remont-kompyuterov',
    serviceName: 'Ремонт компьютеров',
  },
  Моноблоки: {
    slug: 'remont-monoblokov',
    landing: '/remont-monoblokov',
    serviceName: 'Ремонт моноблоков',
  },
  'Дополнительные услуги': {
    slug: 'dopolnitelnye-uslugi',
    landing: '/dopolnitelnye-uslugi',
    serviceName: 'Дополнительные услуги',
  },
}

type CrmPricelist = {
  version?: string
  effectiveMonth?: string
  title?: string
  terms?: string | null
  serviceFormat?: string | null
  categories?: Array<{
    name: string
    items?: CrmPriceItem[]
  }>
}

type CrmPriceItem = {
  sku?: string
  group?: string | null
  name?: string
  modelRange?: string | null
  pricingMode?: string | null
  priceMin?: number | null
  priceMax?: number | null
}

type LocalPriceFile = {
  version?: string
  effectiveMonth?: string
  title?: string
  terms?: string | null
  serviceFormat?: string | null
  categories: string[]
  items: Array<{
    sku?: string
    category: string
    group?: string | null
    name: string
    publicName?: string
    modelRange?: string | null
    pricingMode?: string | null
    priceMin?: number | null
    priceMax?: number | null
  }>
}

type CrmApiResponse = {
  success?: boolean
  data?: CrmPricelist
}

function toPriceType(mode?: string | null): PriceType {
  switch (mode) {
    case 'free':
      return 'free'
    case 'from':
      return 'from'
    case 'range':
      return 'range'
    case 'on_request':
      return 'on_request'
    default:
      return 'fixed'
  }
}

const IPHONE_MODEL_RANGES: Record<string, string[]> = {
  'iPhone 7–15 / SE': ['До 8', 'X–13', '14–15'],
  'iPhone 16 / 17 — актуальные поколения': ['16', '16 Pro', '17', '17 Pro'],
}

/** Приводим строки ПК к утверждённому прайсу v4.0: в CRM они заведены подробнее. */
function normalizePcItems(items: CrmPriceItem[]) {
  const combined = [
    {
      names: ['Диагностика при отказе от ремонта', 'Диагностика без выявленной неисправности'],
      name: 'Диагностика при отказе от ремонта / без выявленной неисправности',
    },
    {
      names: ['BGA-ремонт', 'Восстановление сокета'],
      name: 'BGA-ремонт / восстановление сокета',
    },
    {
      names: ['Сборка игрового ПК', 'Установка водяного охлаждения'],
      name: 'Сборка игрового ПК / водяное охл.',
    },
  ]
  const result: CrmPriceItem[] = []
  const used = new Set<string>()

  for (const item of items) {
    const match = combined.find((entry) => entry.names.includes(item.name || ''))
    if (!match) {
      result.push(item)
      continue
    }
    if (used.has(match.name)) continue
    used.add(match.name)
    result.push({ ...item, name: match.name })
  }
  return result
}

function mapCrmToServices(pricelist: CrmPricelist): CatalogService[] {
  const categories = pricelist.categories || []
  const serviceMap = new Map<string, CatalogPrice[]>()
  let documentSort = 0

  for (const category of categories) {
    const mapping = CATEGORY_LANDING[category.name] || {
      slug: 'prices',
      landing: '/prices',
      serviceName: category.name,
    }
    const serviceKey = mapping.slug

    if (!serviceMap.has(serviceKey)) {
      serviceMap.set(serviceKey, [])
    }

    const modelIndexes = new Map<string, number>()
    const categoryItems = category.name === 'Системные блоки / ПК'
      ? normalizePcItems(category.items || [])
      : category.items || []
    for (const item of categoryItems) {
      const priceType = toPriceType(item.pricingMode)
      const modelRanges = IPHONE_MODEL_RANGES[item.group || ''] || []
      const modelKey = `${item.group || ''}:${item.name || ''}`
      const modelIndex = modelIndexes.get(modelKey) || 0
      modelIndexes.set(modelKey, modelIndex + 1)
      serviceMap.get(serviceKey)!.push({
        key: item.sku || '',
        name: item.name || '',
        group: item.group || '',
        modelRange: item.modelRange || modelRanges[modelIndex] || '',
        description: '',
        price_type: priceType,
        price_from: item.priceMin ?? null,
        price_to: item.priceMax ?? null,
        price_fixed: priceType === 'fixed' ? (item.priceMin ?? null) : null,
        unit: '',
        note: '',
        is_active: true,
        sort: documentSort++,
        category_name: category.name,
        service_slug: mapping.slug,
        service_name: mapping.serviceName,
        landing_path: mapping.landing,
      })
    }
  }

  const services: CatalogService[] = []
  for (const [slug, items] of serviceMap) {
    const first = items[0]
    services.push({
      slug,
      name: first?.service_name || slug,
      landing_path: first?.landing_path || `/${slug}`,
      category_name: first?.category_name || '',
      price_items: items,
    })
  }

  return services
}

function bySlug(services: CatalogService[], slug: string) {
  return slug ? services.filter((item) => item.slug === slug) : services
}

function loadLocalPricelist(): CrmPricelist {
  // Importing the approved price file lets Nitro include it in the server
  // bundle. The runtime container intentionally contains only .output, so a
  // filesystem read from /app/cms would fail after deployment.
  const data = localPriceFile as LocalPriceFile
  const categoryMap = new Map<string, CrmPriceItem[]>()
  for (const item of data.items) {
    const list = categoryMap.get(item.category) || []
    list.push({
      sku: item.sku,
      group: item.group || null,
      name: item.publicName || item.name,
      modelRange: item.modelRange || null,
      pricingMode: item.pricingMode,
      priceMin: item.priceMin,
      priceMax: item.priceMax,
    })
    categoryMap.set(item.category, list)
  }
  return {
    version: data.version,
    effectiveMonth: data.effectiveMonth,
    title: data.title,
    terms: data.terms,
    serviceFormat: data.serviceFormat,
    categories: (data.categories || []).map((name) => ({
      name,
      items: categoryMap.get(name) || [],
    })),
  }
}

/**
 * Эталон цен на сайте — HTML v4.0. CRM остаётся запасным источником
 * для preview/prod, если локальный файл недоступен.
 */
let lastGood: { services: CatalogService[]; fetchedAt: number } | null = null
const STALE_MAX_MS = 24 * 60 * 60 * 1000

export default defineEventHandler(async (event) => {
  const slug = String(getQuery(event).slug || '').trim()
  const config = useRuntimeConfig()
  const crmUrl = String(config.crmPublicPricelistUrl || '').replace(/\/$/, '')

  try {
    const services = mapCrmToServices(loadLocalPricelist())
    lastGood = { services, fetchedAt: Date.now() }
    return { services: bySlug(services, slug) }
  } catch (localError) {
    console.warn('[catalog] local v4 pricelist unavailable', localError)
  }

  if (crmUrl) {
    try {
      const response = await $fetch<CrmApiResponse>(crmUrl, { timeout: 10000 })
      if (!response?.success || !response?.data) throw new Error('Invalid CRM response')
      const services = mapCrmToServices(response.data)
      lastGood = { services, fetchedAt: Date.now() }
      return { services: bySlug(services, slug) }
    } catch (error) {
      console.warn('[catalog] CRM pricelist unavailable', error)
    }
  }

  if (lastGood && Date.now() - lastGood.fetchedAt <= STALE_MAX_MS) {
    return { services: bySlug(lastGood.services, slug) }
  }

  throw createError({
    statusCode: 502,
    statusMessage: 'Прайс-лист временно недоступен. Попробуйте позже.',
  })
})
