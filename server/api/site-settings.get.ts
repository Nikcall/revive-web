import { normalizeSiteHero, SITE_HERO_FALLBACK } from '#shared/site-hero'
import { cmsAssetPath, EMPTY_SITE_CONTACTS, pickLiveString, SITE_CONTACT_KEYS, type SiteMedia } from '#shared/cms-media'
import fallback from '../../cms/seed/content.json'

type DirectusRow = Record<string, unknown> & {
  logo?: unknown
  logo_url?: string
  hero_image?: unknown
  workshop_1?: unknown
  workshop_2?: unknown
  workshop_3?: unknown
}

type DirectusService = {
  slug?: string
  landing_path?: string
  image?: unknown
  photo?: unknown
}

const EMPTY: SiteMedia = {
  ...SITE_HERO_FALLBACK,
  ...EMPTY_SITE_CONTACTS,
  logo_url: '',
  hero_image: '',
  workshop: [],
  servicePhotos: {},
}

function landingKey(service: DirectusService) {
  const path = String(service.landing_path || '').replace(/^\/+|\/+$/g, '')
  return path || String(service.slug || '')
}

function servicePhotos(rows: DirectusService[]) {
  const map: Record<string, string[]> = {}
  for (const row of rows) {
    const key = landingKey(row)
    const url = cmsAssetPath(row.photo) || cmsAssetPath(row.image)
    if (!key || !url) continue
    if (!map[key]) map[key] = []
    if (!map[key].includes(url)) map[key].push(url)
  }
  return map
}

function contactsFrom(row: DirectusRow) {
  const contacts = { ...EMPTY_SITE_CONTACTS }
  for (const key of SITE_CONTACT_KEYS) {
    if (key === 'logo_url') continue
    contacts[key] = pickLiveString(row[key])
  }
  return contacts
}

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const base = String(config.directusUrl || '').replace(/\/$/, '')
  if (!base) {
    return { data: EMPTY }
  }

  try {
    const body = await $fetch<{ data?: DirectusRow }>(`${base}/items/site_settings`, { timeout: 5000 })
    const row = body?.data || {}
    const workshop = [row.workshop_1, row.workshop_2, row.workshop_3]
      .map((item) => cmsAssetPath(item))
      .filter(Boolean)

    let photos: Record<string, string[]> = {}
    try {
      const catalog = await $fetch<{ data?: DirectusService[] }>(`${base}/items/services`, {
        timeout: 5000,
        query: {
          'filter[is_active][_eq]': true,
          fields: 'slug,landing_path,image,photo',
          limit: -1,
        },
      })
      photos = servicePhotos(catalog.data || [])
    } catch {
      photos = {}
    }

    const published = (fallback as { settings?: { phone?: string; phone_href?: string } }).settings
    const data: SiteMedia = {
      ...EMPTY,
      ...normalizeSiteHero(row),
      ...contactsFrom(row),
      phone: published?.phone || '',
      phone_href: published?.phone_href || '',
      logo_url: cmsAssetPath(row.logo) || cmsAssetPath(row.logo_url) || '',
      hero_image: cmsAssetPath(row.hero_image),
      workshop,
      servicePhotos: photos,
    }
    return { data }
  } catch {
    return { data: EMPTY }
  }
})
