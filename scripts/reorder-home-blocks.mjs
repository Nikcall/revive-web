import { readFile, writeFile } from 'node:fs/promises'

const file = new URL('../cms/seed/content.json', import.meta.url)
const data = JSON.parse(await readFile(file, 'utf8'))
const page = data.pages.find((item) => item.slug === 'home')
if (!page) throw new Error('home page missing')

const order = [
  'hero',
  'quiz',
  'steps',
  'care',
  'price_table',
  'repair_cases',
  'reviews',
  'about',
  'faq',
  'cta',
  'track_cta',
]

function keyOf(block) {
  if (block.type === 'text_image' && block.variant === 'steps') return 'steps'
  if (block.type === 'text_image') return 'about'
  if (block.type === 'service_advantages' && block.variant === 'care') return 'care'
  if (block.type === 'service_advantages') return 'catalog'
  return block.type
}

const byKey = new Map()
for (const block of page.blocks) byKey.set(keyOf(block), block)

page.blocks = order.map((key) => {
  const block = byKey.get(key)
  if (!block) throw new Error(`missing block ${key}`)
  return { ...block, visible: true }
})

await writeFile(file, `${JSON.stringify(data, null, 2)}\n`)
console.log(page.blocks.map((block, i) => `${i + 1}. ${keyOf(block)}`).join('\n'))
