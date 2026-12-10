import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const { JSDOM } = require('C:/Users/HIVE/Desktop/revive-crm-main/node_modules/jsdom')

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const htmlPath = process.argv[2] || join(
  process.env.USERPROFILE || '',
  'Desktop',
  'Актуальное по REVIVE главная',
  'REVIVE-Service-Price-v4.0-August-2026.html',
)

const MODEL_RANGE = {
  'До 8 / SE2': 'До 8',
  'X–13 / SE3': 'X–13',
  'X-13 / SE3': 'X–13',
  '14–15': '14–15',
  '14-15': '14–15',
  '16 / 16 Plus / 16e': '16',
  '16 Pro / Pro Max': '16 Pro',
  '17 / 17e / Air': '17',
  '17 Pro / Pro Max': '17 Pro',
}

function clean(text = '') {
  return String(text).replace(/\s+/g, ' ').replace(/\u00a0/g, ' ').trim()
}

function stripNote(cell) {
  const clone = cell?.cloneNode?.(true)
  if (!clone) return clean(cell?.textContent)
  clone.querySelectorAll('.note, .micro-note').forEach((node) => node.remove())
  return clean(clone.textContent)
}

function parsePrice(text = '') {
  const normalized = clean(text).toLowerCase().replace(/–|—/g, '-')
  if (!normalized) return { mode: 'on_request', min: null, max: null }
  if (normalized.includes('бесплат')) return { mode: 'free', min: 0, max: 0 }
  if ((/по\s*оценк|индивидуальн/.test(normalized)) && !/\d/.test(normalized)) {
    return { mode: 'on_request', min: null, max: null }
  }
  const numbers = normalized.match(/\d[\d\s]*/g)?.map((n) => Number(n.replace(/\s/g, ''))) || []
  if (!numbers.length) return { mode: 'on_request', min: null, max: null }
  if (normalized.includes('от')) return { mode: 'from', min: numbers[0], max: null }
  if (normalized.includes('до') || normalized.includes('-')) {
    return { mode: 'range', min: numbers[0], max: numbers[1] || numbers[0] }
  }
  return { mode: 'fixed', min: numbers[0], max: numbers[0] }
}

function sku(parts) {
  const hash = createHash('sha1').update(parts.filter(Boolean).join('|')).digest('hex').slice(0, 12).toUpperCase()
  return `SRV4-${hash}`
}

function push(items, item) {
  const key = `${item.category}|${item.group}|${item.name}|${item.modelRange}|${item.pricingMode}|${item.priceMin}|${item.priceMax}`
  if (items._seen.has(key)) return
  items._seen.add(key)
  items.push(item)
}

const html = await readFile(htmlPath, 'utf8')
const dom = new JSDOM(html)
const doc = dom.window.document
const items = []
items._seen = new Set()

for (const section of doc.querySelectorAll('.section')) {
  const sectionTitle = clean(section.querySelector('.section-title')?.textContent)
  if (!sectionTitle || /как формируется/i.test(sectionTitle)) continue

  let group = ''
  for (const node of section.children) {
    if (node.classList?.contains('category-title')) {
      group = clean(node.textContent)
      continue
    }
    if (node.tagName !== 'TABLE' && !node.querySelector?.('table')) {
      continue
    }
    const tables = node.tagName === 'TABLE' ? [node] : [...node.querySelectorAll('table')]
    for (const table of tables) {
      const isTiered = table.classList.contains('tiered-table') || table.querySelector('thead th')
      if (isTiered && table.querySelectorAll('thead th').length > 2) {
        const headers = [...table.querySelectorAll('thead th')].slice(1).map((th) => clean(th.textContent))
        for (const row of table.querySelectorAll('tbody tr')) {
          const cells = [...row.querySelectorAll('td')]
          const name = stripNote(cells[0])
          if (!name) continue
          headers.forEach((header, i) => {
            const priceText = clean(cells[i + 1]?.textContent)
            if (!priceText) return
            const price = parsePrice(priceText)
            if (price.mode === 'on_request' && price.min == null && !/по\s*оценк/i.test(priceText)) return
            push(items, {
              sku: sku([sectionTitle, group, name, header]),
              category: sectionTitle,
              group,
              name,
              publicName: name,
              modelRange: MODEL_RANGE[header] || header,
              pricingMode: price.mode,
              priceMin: price.min,
              priceMax: price.max,
              priceLabel: priceText,
            })
          })
        }
        group = ''
        continue
      }

      for (const row of table.querySelectorAll('tr')) {
        const cells = [...row.querySelectorAll('td')]
        if (!cells.length) continue
        const first = cells[0]
        const colspan = Number(first.getAttribute('colspan') || 1)
        if (colspan > 1 || cells.length === 1) {
          if (first.classList.contains('category-title') || first.classList.contains('repair-group')) {
            group = clean(first.textContent)
          }
          continue
        }
        const name = stripNote(first)
        const priceText = clean((cells.find((cell) => cell.classList.contains('price')) || cells[cells.length - 1])?.textContent)
        if (!name || !priceText) continue
        const price = parsePrice(priceText)
        push(items, {
          sku: sku([sectionTitle, group, name]),
          category: sectionTitle,
          group,
          name,
          publicName: name,
          modelRange: '',
          pricingMode: price.mode,
          priceMin: price.min,
          priceMax: price.max,
          priceLabel: priceText,
        })
      }
    }
  }
}

delete items._seen
const categories = [...new Set(items.map((item) => item.category))]
const data = {
  version: '4.0',
  effectiveMonth: '2026-08',
  title: 'REVIVE Service — Прайс-лист август 2026',
  source: 'REVIVE-Service-Price-v4.0-August-2026.html',
  terms: 'Диагностика — 0 ₽ при ремонте; при отказе от ремонта — 1 500 ₽, если для категории не указано иное. · Запчасти оплачиваются отдельно. · Итоговая стоимость согласовывается до начала работ. · Срочное выполнение — +30% при технической возможности. · Актуально: август 2026.',
  serviceFormat: 'Выезд и забор техники по Сургуту при необходимости · сложные работы выполняются в мастерской · возврат после проверки',
  categories,
  items,
}

const outDir = join(root, 'cms', 'seed')
await mkdir(outDir, { recursive: true })
const outFile = join(outDir, 'service-price-v4.json')
await writeFile(outFile, `${JSON.stringify(data, null, 2)}\n`)

const byCat = {}
for (const item of items) byCat[item.category] = (byCat[item.category] || 0) + 1
console.log(JSON.stringify({ file: outFile, count: items.length, categories: byCat }, null, 2))
