import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import ts from 'typescript'

function load(path, globals) {
  const source = readFileSync(new URL(path, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  runInNewContext(outputText, { exports, URLSearchParams, ...globals })
  return exports
}

test('consent, reload, change of link, internal navigation, expiry and revocation', async () => {
  let time = 0
  const storage = new Map()
  const hits = []
  const env = {
    document: { cookie: '' }, location: { search: '?utm_source=avito&utm_content=pc&utm_term=private' },
    Date: { now: () => time }, crypto: { randomUUID: () => String(hits.length + 1) },
    sessionStorage: {
      getItem: k => storage.get(k), setItem: (k,v) => storage.set(k,v), removeItem: k => storage.delete(k),
    },
    $fetch: async (_, { body }) => { hits.push(body); return { success: true } },
  }
  const init = () => load('../app/utils/utmVisits.ts', env)
  let api = init()
  await api.trackUtmVisit()
  assert.equal(storage.size, 0)
  assert.equal(hits.length, 0)
  env.document.cookie = 'revive_cookie_consent=accepted'
  await Promise.all([api.trackUtmVisit(), api.trackUtmVisit()])
  api = init()
  await api.trackUtmVisit()
  assert.equal(hits.length, 1)
  assert.equal(hits[0].utm_term, undefined)
  env.location.search = ''
  await api.trackUtmVisit()
  assert.equal(api.currentVisitId(), '1')
  env.location.search = '?utm_source=avito&utm_content=notebook'
  await api.trackUtmVisit()
  assert.equal(api.currentVisitId(), '2')
  time += 1800000
  assert.equal(api.currentVisitId(), undefined)
  await api.trackUtmVisit()
  assert.equal(hits.length, 3)
  env.document.cookie = 'revive_cookie_consent=rejected'
  await api.trackUtmVisit()
  assert.equal(api.currentVisitId(), undefined)
  assert.equal(storage.size, 0)
})

test('visit proxy enforces consent, validates tags and forwards only permitted fields', async () => {
  let consent = 'rejected'
  const body = { visit_id: '11111111-2222-4333-8444-555555555555',
    utm_source: '2gis', utm_medium: 'referral', utm_campaign: '', utm_content: '', phone: 'private' }
  const hits = []
  const api = load('../server/api/utm-visit.post.ts', {
    require: () => ({ rateLimitHit: () => ({ ok: true }) }),
    defineEventHandler: f => f, getCookie: () => consent, getHeader: () => 'same-origin',
    getRequestIP: () => 'localhost', readBody: () => body, createError: e => e,
    useRuntimeConfig: () => ({ crmLeadsUrl: 'https://crm.example/api/public/leads/', crmLeadsKey: 'key' }),
    $fetch: async (url, opts) => { hits.push([url, opts]); return { success: true } },
  }).default
  await assert.rejects(api({}), { statusCode: 403 })
  consent = 'accepted'
  await api({})
  body.utm_content = 'bad@tag'
  await assert.rejects(api({}), { statusCode: 400 })
  assert.equal(hits.length, 1)
  assert.equal(hits[0][0], 'https://crm.example/api/public/visits')
  assert.equal(hits[0][1].body.phone, undefined)
})
