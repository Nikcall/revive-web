import { SITE_HERO_FALLBACK } from '#shared/site-hero'
import { EMPTY_SITE_CONTACTS, type SiteMedia } from '#shared/cms-media'

export { SITE_HERO_FALLBACK }
export type { SiteMedia as SiteHeroSettings }

const EMPTY: SiteMedia = {
  ...SITE_HERO_FALLBACK,
  ...EMPTY_SITE_CONTACTS,
  logo_url: '',
  hero_image: '',
  workshop: [],
  servicePhotos: {},
}

type SiteSettingsResponse = { data?: SiteMedia | null }

export async function useSiteSettings() {
  const { data, error } = await useFetch<SiteSettingsResponse>('/api/site-settings', {
    key: 'site-settings',
  })

  const settings = computed<SiteMedia>(() => ({
    ...EMPTY,
    ...(data.value?.data || {}),
    workshop: data.value?.data?.workshop || [],
    servicePhotos: data.value?.data?.servicePhotos || {},
  }))
  const fromCms = computed(() => Boolean(data.value?.data && !error.value))

  return { settings, error, fromCms }
}
