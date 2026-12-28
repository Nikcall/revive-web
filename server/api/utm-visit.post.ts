import { rateLimitHit } from '../utils/rateLimit'

export default defineEventHandler(async (event) => {
  if (getCookie(event, 'revive_cookie_consent') !== 'accepted' ||
      getHeader(event, 'sec-fetch-site') === 'cross-site') {
    throw createError({ statusCode: 403 })
  }
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  if (!rateLimitHit(`utm:${ip}`, 30, 600000).ok) throw createError({ statusCode: 429 })
  const input = await readBody(event)
  const fields = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content']
  if (typeof input?.visit_id !== 'string' ||
      !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(input.visit_id) ||
      !input.utm_source || fields.some(k => typeof input[k] !== 'string' ||
        !/^[a-zA-Z0-9._-]{0,100}$/.test(input[k]))) {
    throw createError({ statusCode: 400 })
  }
  const config = useRuntimeConfig()
  const url = String(config.crmLeadsUrl || '').trim()
  const key = String(config.crmLeadsKey || '').trim()
  if (!key || !/\/api\/public\/leads\/?$/.test(url)) throw createError({ statusCode: 503 })
  const body = Object.fromEntries(['visit_id', ...fields].map(k => [k, input[k]]))
  try {
    const result = await $fetch<{ success: boolean }>(url.replace(/leads\/?$/, 'visits'), {
      method: 'POST', headers: { 'x-revive-website-key': key }, body,
      redirect: 'error', timeout: 3500, retry: 0,
    })
    if (result?.success !== true) throw new Error('Visit not acknowledged')
    return { success: true }
  } catch {
    throw createError({ statusCode: 502 })
  }
})
