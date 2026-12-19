import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createContext, runInContext } from 'node:vm'
import ts from 'typescript'

function loadTypeScript(file, globals, mockedModules = {}) {
  const source = readFileSync(new URL(file, import.meta.url), 'utf8')
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const exports = {}
  const context = createContext({
    exports,
    require: (id) => mockedModules[id] || {},
    ...globals,
  })
  runInContext(outputText, context)
  return exports.default
}

function leadHandler({ crmUrl, crmResponse, crmError, logs = [] }) {
  const body = {
    name: 'Test customer',
    phone: '+79876543210',
    message: 'Test message',
    service: 'Repair',
    page_url: '/',
  }
  return loadTypeScript('../server/api/leads.post.ts', {
    defineEventHandler: (handler) => handler,
    getRequestIP: () => '127.0.0.1',
    getCookie: () => undefined,
    readBody: async () => body,
    useRuntimeConfig: () => ({ crmLeadsUrl: crmUrl, crmLeadsKey: '' }),
    createError: ({ statusCode, statusMessage }) =>
      Object.assign(new Error(statusMessage), { statusCode }),
    $fetch: async () => {
      if (crmError) throw crmError
      return crmResponse
    },
    console: {
      info: (...args) => logs.push(args),
      error: (...args) => logs.push(args),
    },
  }, {
    '#shared/lead-contract': {
      ATTR_COOKIE: 'rv_attr',
      emptyToNull: (value) => value || null,
      parseAttributionCookie: () => ({}),
    },
    '../utils/phone': {
      clip: (value, limit) => String(value || '').trim().slice(0, limit),
      isRuMobile: (value) => value === '+79876543210',
      normalizeRuPhone: (value) => value,
      parseAttributionCookie: () => ({}),
    },
    '../utils/rateLimit': {
      rateLimitHit: () => ({ ok: true }),
    },
  })
}

test('lead endpoint does not claim delivery or log personal data when CRM is unconfigured', async () => {
  const logs = []
  const handler = leadHandler({ crmUrl: '', logs })
  await assert.rejects(handler({}), (error) => error.statusCode === 503)
  assert.deepEqual(logs, [])
})

test('lead endpoint confirms delivery only after CRM accepts the lead', async () => {
  const rejected = leadHandler({ crmUrl: 'https://crm.example/leads', crmResponse: { success: false } })
  await assert.rejects(rejected({}), (error) => error.statusCode === 502)

  const accepted = leadHandler({
    crmUrl: 'https://crm.example/leads',
    crmResponse: { success: true, lead_id: 42 },
  })
  assert.deepEqual(JSON.parse(JSON.stringify(await accepted({}))), {
    success: true,
    lead_id: 42,
    forwarded: true,
  })
})

test('sitemap uses the public origin and includes only published article and case pages', async () => {
  const nuxtConfig = readFileSync(new URL('../nuxt.config.ts', import.meta.url), 'utf8')
  assert.match(nuxtConfig, /sources:\s*\[['"]\/api\/__sitemap__\/urls['"]\]/)
  assert.match(nuxtConfig, /excludeAppSources:\s*\[['"]nuxt:pages['"]\]/)
  assert.match(nuxtConfig, /site:\s*\{\s*url:\s*PRODUCTION_SITE_URL/s)

  const handler = loadTypeScript('../server/api/__sitemap__/urls.get.ts', {
    defineEventHandler: (route) => route,
    $fetch: async (path) => {
      if (path === '/api/catalog') return { services: [] }
      if (path.startsWith('/api/posts')) {
        return { data: [{ slug: 'draft-post', status: 'draft' }] }
      }
      if (path.startsWith('/api/cases')) {
        return {
          data: [
            { slug: 'published-case', status: 'published', published_at: '2026-10-01' },
            { slug: 'draft-case', status: 'draft' },
          ],
        }
      }
      throw new Error(`Unexpected request: ${path}`)
    },
    console,
  }, {
    '#shared/site-env': { PRODUCTION_SITE_URL: 'https://revive.su' },
  })

  const urls = await handler()
  const paths = urls.map(({ loc }) => loc)
  assert.ok(paths.includes('https://revive.su/cases'))
  assert.equal(
    JSON.stringify(urls.find(({ loc }) => loc === 'https://revive.su/cases/published-case')),
    JSON.stringify({
      loc: 'https://revive.su/cases/published-case',
      changefreq: 'monthly',
      priority: 0.6,
      lastmod: '2026-10-01',
    }),
  )
  assert.ok(!paths.includes('https://revive.su/cases/draft-case'))
  assert.ok(!paths.includes('https://revive.su/articles'))
  assert.ok(!paths.includes('https://revive.su/articles/draft-post'))
  assert.ok(paths.every((path) => path.startsWith('https://revive.su/')))
})
