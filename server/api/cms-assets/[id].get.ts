const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export default defineEventHandler(async (event) => {
  const id = String(getRouterParam(event, 'id') || '')
  if (!UUID.test(id)) {
    throw createError({ statusCode: 400, statusMessage: 'Bad file id' })
  }

  const base = String(useRuntimeConfig().directusUrl || '').replace(/\/$/, '')
  if (!base) {
    throw createError({ statusCode: 404, statusMessage: 'CMS is not configured' })
  }

  const upstream = await fetch(`${base}/assets/${id}`).catch(() => null)
  if (!upstream || !upstream.ok) {
    throw createError({ statusCode: 404, statusMessage: 'File not found' })
  }

  setHeader(event, 'content-type', upstream.headers.get('content-type') || 'application/octet-stream')
  setHeader(event, 'cache-control', 'public, max-age=86400')
  return Buffer.from(await upstream.arrayBuffer())
})
