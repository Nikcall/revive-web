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
  assert.equal(chip?.image, '/images/media/device-pc.png')
  assert.ok(tab?.categories.includes('Моноблоки'))
  assert.notEqual(chip?.id, 'smartphone')
})

test('services page keeps the monoblock card on the pc artwork', () => {
  assert.match(services, /monoblock:\s*'\/images\/media\/device-pc\.png'/)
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
