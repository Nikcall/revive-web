/** UUID файла Directus или уже готовый URL. */
export function fileId(value: unknown): string {
  if (!value) return ''
  if (typeof value === 'string') return value.trim()
  if (typeof value === 'object' && value !== null && 'id' in value) {
    return String((value as { id?: string }).id || '').trim()
  }
  return ''
}

export function isHttpOrLocalPath(value: string) {
  return value.startsWith('http://') || value.startsWith('https://') || value.startsWith('/')
}

/** Браузер ходит в Nuxt, Nuxt — в Directus. Так фото работают и при внутреннем :8055. */
export function cmsAssetPath(value: unknown): string {
  const raw = fileId(value)
  if (!raw) return ''
  if (isHttpOrLocalPath(raw)) return raw
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(raw)) return ''
  return `/api/cms-assets/${raw}`
}

export const EMPTY_SITE_CONTACTS = {
  site_name: '',
  header_cta_text: '',
  phone: '',
  phone_href: '',
  email: '',
  legal_name: '',
  inn: '',
  ogrnip: '',
  address: '',
  city: '',
  hours: '',
  telegram: '',
  whatsapp: '',
  vk: '',
  max: '',
  cookie_text: '',
  maps_2gis: '',
  maps_yandex: '',
}

export type SiteMedia = {
  hero_title: string
  hero_subtitle: string
  hero_button_text: string
  hero_button_url: string
  logo_url: string
  hero_image: string
  workshop: string[]
  servicePhotos: Record<string, string[]>
} & typeof EMPTY_SITE_CONTACTS

export const SITE_CONTACT_KEYS = [
  'site_name',
  'header_cta_text',
  'phone',
  'phone_href',
  'email',
  'legal_name',
  'inn',
  'ogrnip',
  'city',
  'hours',
  'telegram',
  'whatsapp',
  'vk',
  'max',
  'cookie_text',
  'logo_url',
] as const

export function pickLiveString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}
