import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createContext, runInContext } from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../app/composables/useAttribution.ts', import.meta.url), 'utf8')
  .replaceAll('import.meta.client', 'true')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
})

function setup() {
  const cookies = new Map()
  const stored = new Map()
  const document = {
    referrer: '',
    get cookie() { return [...cookies].map(([key, value]) => `${key}=${value}`).join('; ') },
    set cookie(value) {
      const [pair] = value.split(';')
      const [key, val] = pair.split('=')
      if (value.includes('Max-Age=0')) cookies.delete(key)
      else cookies.set(key, val)
    },
  }
  const exports = {}
  const context = createContext({
    exports,
    document,
    location: { hostname: 'revive.su' },
    sessionStorage: {
      getItem: (key) => stored.get(key) || null,
      setItem: (key, value) => stored.set(key, value),
    },
    URL,
    require: () => ({
      ATTR_COOKIE: 'rv_attr',
      ATTR_STORAGE: 'rv_attr',
      ATTRIBUTION_KEYS: ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid'],
      EMPTY_ATTRIBUTION: {
        utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', utm_term: '', yclid: '',
        landing_page: '', referrer: '',
      },
    }),
  })
  runInContext(outputText, context)
  return { capture: exports.captureAttribution, cookies, stored }
}

test('campaign data remains available for the current lead without consent but is not stored', () => {
  const { capture, cookies, stored } = setup()
  const lead = capture({ utm_source: 'search' }, '/prices')
  assert.equal(lead.utm_source, 'search')
  assert.equal(lead.landing_page, '/prices')
  assert.equal(cookies.has('rv_attr'), false)
  assert.equal(stored.has('rv_attr'), false)
})

test('attribution is persisted only with consent and old values are ignored after rejection', () => {
  const { capture, cookies, stored } = setup()
  cookies.set('revive_cookie_consent', 'accepted')
  capture({ utm_source: 'search' }, '/prices')
  assert.equal(cookies.has('rv_attr'), true)
  assert.equal(stored.has('rv_attr'), true)

  cookies.set('revive_cookie_consent', 'rejected')
  const lead = capture({ utm_source: 'direct' }, '/contacts')
  assert.equal(lead.utm_source, 'direct')
  assert.equal(lead.landing_page, '/contacts')
  assert.equal(JSON.parse(stored.get('rv_attr')).utm_source, 'search')
})
