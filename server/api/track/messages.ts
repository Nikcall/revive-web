/**
 * Server proxy: /api/track/messages
 * Lookup sessions use a short-lived access header; existing personal links keep token support.
 */
export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const token = String(query.token || '').trim()
  const lookupAccess = String(getHeader(event, 'x-revive-track-access') || '').trim()

  if (!token && !lookupAccess) {
    throw createError({ statusCode: 400, statusMessage: 'Нет доступа к заявке' })
  }

  const config = useRuntimeConfig()
  const crmUrl = String(config.crmTrackUrl || '').replace(/\/$/, '')

  if (!crmUrl) {
    throw createError({ statusCode: 500, statusMessage: 'CRM tracking URL not configured' })
  }

  const method = getMethod(event)

  try {
    if (method === 'GET') {
      return await $fetch(`${crmUrl}/api/public/order/messages`, {
        method: 'GET',
        ...(lookupAccess ? { headers: { 'x-revive-track-access': lookupAccess } } : { params: { token } }),
        timeout: 10000,
      })
    }

    const body = await readBody(event)
    const text = String(body?.text || '').trim()

    if (!text) {
      throw createError({ statusCode: 400, statusMessage: 'Введите текст сообщения' })
    }
    if (text.length > 1000) {
      throw createError({ statusCode: 400, statusMessage: 'Слишком длинное сообщение' })
    }

    return await $fetch(`${crmUrl}/api/public/order/messages`, {
      method: 'POST',
      ...(lookupAccess ? { headers: { 'x-revive-track-access': lookupAccess } } : { params: { token } }),
      body: { text },
      timeout: 10000,
    })
  } catch (err: any) {
    if (err.statusCode) throw err
    const status = err?.response?.status || err?.statusCode || 502
    const errBody = err?.response?._data || err?.data
    throw createError({
      statusCode: [400, 401, 403, 404, 429].includes(status) ? status : 502,
      statusMessage: errBody?.error || 'Ошибка сервера',
    })
  }
})
