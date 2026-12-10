import type { CmsFaq } from '~/types/cms'

type DirectusFaq = {
  question?: string
  answer?: string
  sort?: number
  cta_text?: string | null
  cta_href?: string | null
}

export default defineEventHandler(async () => {
  const base = String(useRuntimeConfig().directusUrl || '').replace(/\/$/, '')
  if (!base) return { data: [] as CmsFaq[] }

  try {
    const body = await $fetch<{ data?: DirectusFaq[] }>(`${base}/items/faq`, {
      timeout: 5000,
      query: {
        sort: 'sort',
        limit: -1,
        fields: 'question,answer,sort,cta_text,cta_href',
      },
    })
    const data = (body.data || [])
      .filter((item) => item.question && item.answer)
      .map((item, index) => {
        const oldWorkshopAddress = /Игоря Киртбая\s*,?\s*(?:д\.?\s*)?24\s*\/\s*1/i.test(String(item.answer))
        return {
          question: oldWorkshopAddress ? 'Как передать технику в ремонт?' : String(item.question),
          answer: oldWorkshopAddress
            ? 'Свяжитесь с нами — согласуем место и время личной передачи или забор и доставку по Сургуту. При приёме фиксируем состояние устройства и оформляем документы.'
            : String(item.answer),
          sort: item.sort ?? index + 1,
          ...(item.cta_text && item.cta_href ? { cta_text: String(item.cta_text), cta_href: String(item.cta_href) } : {}),
        }
      })
    return { data }
  } catch {
    return { data: [] as CmsFaq[] }
  }
})
