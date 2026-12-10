/**
 * Фото из Directus Files.
 * Site Settings: логотип, фото героя, три кадра мастерской.
 * Services: одно фото на направление (страница услуги).
 *
 *   node cms/schema/media.mjs
 *   или npm run cms:bootstrap
 */
function fileField(collection, name, note) {
  return {
    collection,
    field: name,
    type: 'uuid',
    meta: {
      interface: 'file-image',
      special: ['file'],
      display: 'image',
      width: 'half',
      note,
    },
    schema: {},
  }
}

const FILE_FIELDS = [
  fileField('site_settings', 'logo', 'Логотип в шапке. Если пусто — файл сайта.'),
  fileField('site_settings', 'hero_image', 'Фото справа на главной. Если пусто — текущее фото мастерской.'),
  fileField('site_settings', 'workshop_1', 'Блок «Как передать технику»: рабочий стол. Лучше — вход или ориентир у мастерской.'),
  fileField('site_settings', 'workshop_2', 'Место приёма техники. Без фото слот на сайте скрыт — не подставляйте декоративный кадр.'),
  fileField('site_settings', 'workshop_3', 'Диагностика и ремонт, рабочий стол. Реальное рабочее место, не стоковый снимок.'),
  fileField('services', 'photo', 'Фото на странице услуги. Если пусто — фото из сайта.'),
]

const TEXT_FIELDS = [
  {
    collection: 'site_settings',
    field: 'max',
    type: 'string',
    meta: { interface: 'input', width: 'half', note: 'Ссылка MAX. Если пусто — значение с сайта.' },
    schema: {},
  },
  {
    collection: 'site_settings',
    field: 'maps_2gis',
    type: 'string',
    meta: { interface: 'input', width: 'full', note: 'Ссылка на карточку 2ГИС.' },
    schema: {},
  },
  {
    collection: 'site_settings',
    field: 'maps_yandex',
    type: 'text',
    meta: { interface: 'input-multiline', width: 'full', note: 'Ссылка Яндекс Карты.' },
    schema: {},
  },
  {
    collection: 'faq',
    field: 'cta_text',
    type: 'string',
    meta: { interface: 'input', width: 'half', note: 'Необязательная ссылка под ответом, например «Смотреть цены».' },
    schema: {},
  },
  {
    collection: 'faq',
    field: 'cta_href',
    type: 'string',
    meta: { interface: 'input', width: 'half', note: 'URL ссылки, например /prices или /track.' },
    schema: {},
  },
]

async function ensureFileRelation(api, token, collection, field) {
  const relations = await api('/relations?limit=-1', {}, token)
  const have = (relations.data || []).some((row) => row.collection === collection && row.field === field)
  if (have) return
  await api('/relations', {
    method: 'POST',
    body: JSON.stringify({
      collection,
      field,
      related_collection: 'directus_files',
      meta: { one_field: null, sort_field: null },
      schema: { on_delete: 'SET NULL' },
    }),
  }, token)
  console.log(`+ ${collection}.${field} → directus_files`)
}

async function resolvePublicPolicyId(api, token) {
  const policies = await api('/policies?limit=-1', {}, token)
  const rows = policies.data || []
  const pub = rows.find((p) => p.name === '$t:public_label' || /^public$/i.test(String(p.name || '')))
    || rows.find((p) => p.admin_access === false && p.app_access === false)
  return pub?.id || ''
}

export async function applyMediaSchema(api, token) {
  for (const field of [...FILE_FIELDS, ...TEXT_FIELDS]) {
    const existing = await api(`/fields/${field.collection}`, {}, token)
    const names = new Set((existing.data || []).map((x) => x.field))
    if (names.has(field.field)) continue
    await api(`/fields/${field.collection}`, { method: 'POST', body: JSON.stringify(field) }, token)
    console.log(`  + ${field.collection}.${field.field}`)
  }

  for (const field of FILE_FIELDS) {
    await ensureFileRelation(api, token, field.collection, field.field)
  }

  const publicPolicyId = await resolvePublicPolicyId(api, token)
  if (!publicPolicyId) {
    console.log('! public policy not found — выдайте Public read на directus_files')
    return
  }

  const allPerms = await api(`/permissions?filter[policy][_eq]=${publicPolicyId}&limit=-1`, {}, token)
  const haveFilesRead = (allPerms.data || []).some((p) => p.collection === 'directus_files' && p.action === 'read')
  if (!haveFilesRead) {
    await api('/permissions', {
      method: 'POST',
      body: JSON.stringify({
        policy: publicPolicyId,
        collection: 'directus_files',
        action: 'read',
        fields: ['*'],
        permissions: {},
        validation: {},
      }),
    }, token)
    console.log('+ public read directus_files')
  }
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('cms/schema/media.mjs')
if (isMain) {
  const DIRECTUS = process.env.DIRECTUS_URL || 'http://localhost:8055'
  const EMAIL = process.env.DIRECTUS_ADMIN_EMAIL || 'admin@revive.su'
  const PASSWORD = process.env.DIRECTUS_ADMIN_PASSWORD || 'ReviveCmsLocal1!'
  const res = await fetch(`${DIRECTUS}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: EMAIL, password: PASSWORD }),
  })
  const login = await res.json()
  if (!res.ok) {
    console.error('Directus login failed', login)
    process.exit(1)
  }
  const token = login.data.access_token
  const api = async (path, options = {}, auth) => {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
    if (auth) headers.Authorization = `Bearer ${auth}`
    const response = await fetch(`${DIRECTUS}${path}`, { ...options, headers })
    const text = await response.text()
    let body = null
    try { body = text ? JSON.parse(text) : null } catch { body = { raw: text } }
    if (!response.ok) {
      const err = new Error(`${options.method || 'GET'} ${path} → ${response.status}`)
      err.body = body
      throw err
    }
    return body
  }
  await applyMediaSchema(api, token)
  console.log('media schema ok')
}
