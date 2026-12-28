import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createContext, runInContext } from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../app/plugins/yandex-metrika.client.ts', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
})

function setup(initialConsent = '', origin = 'https://revive.su') {
  let consent = initialConsent
  let reloads = 0
  const scripts = []
  const callbacks = []
  const listeners = new Map()
  const hooks = new Map()
  const document = {
    readyState: 'complete',
    referrer: '',
    title: 'REVIVE',
    get cookie() { return consent ? `revive_cookie_consent=${consent}` : '' },
    querySelector: () => scripts[0] || null,
    createElement: () => ({}),
    head: { appendChild: (script) => scripts.push(script) },
  }
  const window = {
    location: { origin, hostname: new URL(origin).hostname, href: origin + '/', reload: () => { reloads++ } },
    requestIdleCallback: (callback) => callbacks.push(callback),
    addEventListener: (name, callback) => listeners.set(name, callback),
  }
  const exports = {}
  const context = createContext({
    exports,
    document,
    window,
    Date,
    defineNuxtPlugin: (plugin) => plugin,
    useRuntimeConfig: () => ({ public: { yandexMetrikaId: '123456' } }),
  })
  runInContext(outputText, context)
  exports.default({ hook: (name, callback) => hooks.set(name, callback) })

  return {
    window,
    scripts,
    hooks,
    get reloads() { return reloads },
    choose(value) {
      consent = value
      listeners.get('revive:analytics-consent')?.()
    },
    runIdle() { while (callbacks.length) callbacks.shift()() },
  }
}

test('non-production origins never load the public counter even with consent', () => {
  for (const origin of ['http://localhost:3000', 'http://127.0.0.1:5173', 'https://crm.revive.su', 'https://preview.revive.su', 'http://revive.su']) {
    const site = setup('accepted', origin)
    site.choose('accepted')
    site.runIdle()
    assert.equal(site.scripts.length, 0, origin)
    assert.equal(site.window.ym, undefined, origin)
  }
})

test('no Metrika script, initialization or page hit before consent and after rejection', () => {
  const site = setup()
  site.hooks.get('app:mounted')()
  site.choose('rejected')
  site.runIdle()
  assert.equal(site.scripts.length, 0)
  assert.equal(site.window.ym, undefined)
})

test('consent enables Metrika once and withdrawal stops it after reload', () => {
  const site = setup()
  site.choose('accepted')
  site.runIdle()
  assert.equal(site.scripts.length, 1)
  assert.equal(site.scripts[0].src, 'https://mc.yandex.ru/metrika/tag.js')
  assert.deepEqual(Array.from(site.window.ym.a, (call) => call[1]), ['init', 'hit'])
  site.choose('accepted')
  site.runIdle()
  assert.equal(site.scripts.length, 1)
  site.choose('rejected')
  assert.equal(site.reloads, 1)
})

test('rejection before a scheduled start prevents third-party loading', () => {
  const site = setup('accepted')
  site.choose('rejected')
  site.runIdle()
  assert.equal(site.scripts.length, 0)
  assert.equal(site.reloads, 0)
})
