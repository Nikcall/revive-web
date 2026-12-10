/**
 * Server proxy: POST /api/track/approval with short-lived lookup access.
 * body: { status: 'approved' | 'rejected' }
 */
export default defineEventHandler(async (event) => {
  const token = String(getQuery(event).token || '').trim()
  const lookupAccess = String(getHeader(event, 'x-revive-track-access') || '').trim()
  if (!token && !lookupAccess) {
    throw createError({ statusCode: 400, statusMessage: 'Нет доступа к заявке' })
  }

  const body = await readBody(event)
  const status = String(body?.status || '').trim()
  if (!['approved', 'rejected'].includes(status)) {
    throw createError({ statusCode: 400, statusMessage: 'Нужно согласовать или отказаться' })
  }

  const config = useRuntimeConfig()
  const crmUrl = String(config.crmTrackUrl || '').replace(/\/$/, '')
  if (!crmUrl) {
    throw createError({ statusCode: 500, statusMessage: 'CRM tracking URL not configured' })
  }

  try {
    return await $fetch(`${crmUrl}/api/public/order/approval`, {
      method: 'POST',
      ...(lookupAccess ? { headers: { 'x-revive-track-access': lookupAccess } } : { params: { token } }),
      body: { status },
      timeout: 10000,
    })
  } catch (err: any) {
    const code = err?.response?.status || err?.statusCode || 502
    const errBody = err?.response?._data || err?.data
    throw createError({
      statusCode: [400, 401, 403, 404, 429].includes(code) ? code : 502,
      statusMessage: errBody?.error || 'Не удалось сохранить решение',
    })
  }
})
