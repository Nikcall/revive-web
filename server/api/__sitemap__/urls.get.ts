import { PRODUCTION_SITE_URL } from '#shared/site-env'

const STATIC_ROUTES = [
  '/',
  '/prices',
  '/contacts',
  '/remont-iphone',
  '/remont-smartfonov',
  '/remont-noutbukov',
  '/remont-macbook',
  '/remont-planshetov',
  '/remont-kompyuterov',
  '/remont-monoblokov',
  '/remont-ipad',
  '/remont-imac',
  '/ustanovka-po',
  '/dopolnitelnye-uslugi',
  '/chistka-noutbuka',
  '/remont-materinskoi-platy',
  '/chistka-kompyutera',
  '/sborka-igrovogo-pk',
  '/vyezd-mastera',
  '/uslugi',
  '/b2b',
]

export default defineEventHandler(async () => {
  const base = PRODUCTION_SITE_URL

  const urls = STATIC_ROUTES.map((path) => ({
    loc: `${base}${path}`,
    changefreq: path === '/' ? 'daily' : 'weekly',
    priority: path === '/' ? 1.0 : 0.8,
  }))

  try {
    const catalog = await $fetch<{ services?: Array<{ landing_path?: string }> }>('/api/catalog', {
      timeout: 8000,
    })
    for (const svc of catalog.services || []) {
      if (svc.landing_path && !STATIC_ROUTES.includes(svc.landing_path)) {
        urls.push({
          loc: `${base}${svc.landing_path}`,
          changefreq: 'weekly',
          priority: 0.7,
        })
      }
    }
  } catch (error) {
    console.warn('[sitemap] Could not load catalog routes', error)
  }

  // Section index pages are listed only when they have published content,
  // so empty sections are not offered to search engines.
  const sections: Array<{ index: string; api: string; prefix: string }> = [
    { index: '/articles', api: '/api/posts?limit=50', prefix: '/articles' },
    { index: '/cases', api: '/api/cases?limit=50', prefix: '/cases' },
  ]
  for (const section of sections) {
    try {
      const res = await $fetch<{
        data?: Array<{ slug?: string; published_at?: string; status?: string }>
      }>(section.api, { timeout: 8000 })
      const items = (res.data || []).filter(
        (item): item is { slug: string; published_at?: string; status: string } =>
          item.status === 'published' && Boolean(item.slug),
      )
      if (!items.length) continue
      urls.push({ loc: `${base}${section.index}`, changefreq: 'weekly', priority: 0.6 })
      for (const item of items) {
        urls.push({
          loc: `${base}${section.prefix}/${item.slug}`,
          changefreq: 'monthly',
          priority: 0.6,
          ...(item.published_at ? { lastmod: item.published_at } : {}),
        })
      }
    } catch (error) {
      console.warn(`[sitemap] Could not load ${section.index}`, error)
    }
  }

  return urls
})
