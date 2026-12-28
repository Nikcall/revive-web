import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { createContext, runInContext } from 'node:vm'
import ts from 'typescript'

const source = readFileSync(new URL('../app/config/devices.ts', import.meta.url), 'utf8')
const page = readFileSync(new URL('../app/pages/[slug].vue', import.meta.url), 'utf8')
const services = readFileSync(new URL('../app/pages/uslugi.vue', import.meta.url), 'utf8')
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
})
const exports = {}
runInContext(outputText, createContext({ exports }))

test('catalog routes notebook, MacBook and PC prices to distinct landing pages', async () => {
  const source = readFileSync(new URL('../server/api/catalog.get.ts', import.meta.url), 'utf8')
  const prices = JSON.parse(readFileSync(new URL('../cms/seed/service-price-v4.json', import.meta.url), 'utf8'))
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  })
  const api = {}
  runInContext(outputText, createContext({
    exports: api,
    require: () => ({ default: prices }),
    defineEventHandler: handler => handler,
    getQuery: event => event,
    useRuntimeConfig: () => ({}),
  }))
  for (const [slug, category] of [
    ['remont-noutbukov', 'Ноутбуки'],
    ['remont-macbook', 'MacBook'],
    ['remont-kompyuterov', 'Системные блоки / ПК'],
  ]) {
    const { services } = await api.default({ slug })
    assert.equal(services.length, 1, slug)
    const [service] = services
    assert.equal(service.landing_path, '/' + slug)
    assert.ok(service.price_items.length > 0)
    for (const item of service.price_items) {
      assert.equal(item.category_name, category)
      assert.equal(item.service_slug, slug)
      assert.equal(item.landing_path, '/' + slug)
    }
  }
})

test('each linked price category has a matching chip and catalog tab', () => {
  const ids = [...page.matchAll(/\/prices\?device=([a-z]+)/g)].map((match) => match[1])
  for (const id of ids) {
    const chip = exports.PRICE_CHIPS.find((item) => item.id === id)
    assert.ok(chip, `Missing price chip for ${id}`)
    const tab = exports.DEVICE_TABS.find((item) => item.id === chip.tab)
    assert.ok(tab, `Missing catalog tab for ${id}`)
    if (chip.sub) assert.ok(tab.categories.includes(chip.sub), `Invalid category for ${id}`)
  }
})

test('monoblock service opens the monoblock catalog, not smartphones', () => {
  const id = exports.SLUG_TO_DEVICE_ID['remont-monoblokov']
  const chip = exports.PRICE_CHIPS.find((item) => item.id === id)
  const tab = exports.DEVICE_TABS.find((item) => item.id === chip?.tab)
  assert.equal(chip?.label, 'Моноблоки')
  assert.equal(chip?.image, '/images/media/device-pc.webp')
  assert.ok(tab?.categories.includes('Моноблоки'))
  assert.notEqual(chip?.id, 'smartphone')
})

test('services page keeps the monoblock card on the pc artwork', () => {
  assert.match(services, /monoblock:\s*'\/images\/media\/device-pc\.webp'/)
})

test('iMac service opens the iMac catalog, not smartphones', () => {
  const id = exports.SLUG_TO_DEVICE_ID['remont-imac']
  const chip = exports.PRICE_CHIPS.find((item) => item.id === id)
  const tab = exports.DEVICE_TABS.find((item) => item.id === chip?.tab)
  assert.equal(chip?.label, 'iMac')
  assert.equal(chip?.sub, 'iMac')
  assert.equal(chip?.image, '/images/media/monoblock.jpg')
  assert.ok(tab?.categories.includes('iMac'))
  assert.notEqual(chip?.id, 'smartphone')
})
