export type SiteHeroSettings = {
  hero_title: string
  hero_subtitle: string
  hero_button_text: string
  hero_button_url: string
}

export const SITE_HERO_FALLBACK: SiteHeroSettings = {
  hero_title: 'Ремонт компьютеров, ноутбуков и смартфонов в Сургуте',
  hero_subtitle: 'Найдём причину неисправности, согласуем стоимость и только после этого приступим к ремонту.',
  hero_button_text: 'Узнать стоимость',
  hero_button_url: '#services',
}

const OLD_SUBTITLES = [
  'Найдём неисправность, согласуем стоимость и только после этого приступим к ремонту.',
  'Сначала найдём неисправность. Затем согласуем стоимость и только после этого приступим к ремонту.',
]

function heroButtonText(value?: string) {
  if (!value || value === 'Оставить заявку' || value === 'Записаться на ремонт' || value === 'Узнать цену за 3 шага' || value === 'Узнать стоимость ремонта') {
    return SITE_HERO_FALLBACK.hero_button_text
  }
  return value
}

function heroSubtitle(value?: string) {
  if (!value || OLD_SUBTITLES.includes(value)) return SITE_HERO_FALLBACK.hero_subtitle
  return value
}

function heroButtonUrl(value?: string) {
  if (!value || value === '#order') return SITE_HERO_FALLBACK.hero_button_url
  return value
}

export function normalizeSiteHero(row?: Partial<SiteHeroSettings> | null): SiteHeroSettings {
  return {
    hero_title: row?.hero_title || SITE_HERO_FALLBACK.hero_title,
    hero_subtitle: heroSubtitle(row?.hero_subtitle),
    hero_button_text: heroButtonText(row?.hero_button_text),
    hero_button_url: heroButtonUrl(row?.hero_button_url),
  }
}
