import type { CatalogPrice } from '#shared/catalog'
import { catalogAmount, catalogPriceLabel, collapsePriceVariants, isCatalogDiagnostic } from '#shared/catalog'
import type { DeviceTab } from '~/config/devices'

export const HOMEPAGE_TABS: DeviceTab[] = [
  { id: 'smartphone', label: 'Смартфоны', categories: ['Смартфоны (Samsung, Xiaomi, Android)'] },
  { id: 'apple', label: 'Apple', categories: ['iPhone', 'iPad', 'MacBook', 'iMac'] },
  { id: 'notebook', label: 'Ноутбуки', categories: ['Ноутбуки'] },
  { id: 'pc', label: 'Компьютеры', categories: ['Системные блоки / ПК'] },
  { id: 'tablet', label: 'Планшеты', categories: ['Планшеты Android'] },
  { id: 'monoblock', label: 'Моноблоки', categories: ['Моноблоки'] },
  { id: 'software', label: 'ПО', categories: ['ПО / Windows / macOS'] },
]

type HomepagePriceSpec = {
  label: string
  match: string[]
  asFrom?: boolean
  afterDiagnosis?: boolean
}

export type HomepagePriceRow = {
  key: string
  label: string
  priceLabel: string
  afterDiagnosis?: boolean
}

const SPECS: Record<string, HomepagePriceSpec[]> = {
  smartphone: [
    { label: 'Замена дисплея', match: ['замена дисплея'], asFrom: true },
    { label: 'Замена аккумулятора', match: ['замена аккумулятора'] },
    { label: 'Ремонт разъёма зарядки', match: ['разъёма питания', 'разъема питания', 'разъёма зарядки', 'разъема зарядки'] },
    { label: 'Динамик / микрофон', match: ['ремонт динамика', 'ремонт микрофона'], asFrom: true },
    { label: 'Восстановление ПО', match: ['восстановление прошивки'] },
    { label: 'Ремонт платы', match: ['компонентный ремонт платы'], afterDiagnosis: true },
  ],
  'apple:iPhone': [
    { label: 'Замена дисплея', match: ['замена дисплея'], asFrom: true },
    { label: 'Замена аккумулятора', match: ['замена аккумулятора'], asFrom: true },
    { label: 'Разъём зарядки', match: ['разъём зарядки', 'usb-c'], asFrom: true },
    { label: 'Динамик / микрофон', match: ['динамик'], asFrom: true },
    { label: 'Восстановление iOS', match: ['восстановление ios', 'перепрошивка'] },
    { label: 'Ремонт после попадания жидкости', match: ['жидкост'], afterDiagnosis: true },
    { label: 'Ремонт платы', match: ['компонентный ремонт платы'], afterDiagnosis: true },
  ],
  'apple:iPad': [
    { label: 'Замена тачскрина', match: ['тачскрин'], asFrom: true },
    { label: 'Замена дисплея', match: ['дисплейного модуля', 'замена lcd'], asFrom: true },
    { label: 'Замена аккумулятора', match: ['аккумулятор'], asFrom: true },
    { label: 'Ремонт разъёма зарядки', match: ['usb-c', 'lightning'], asFrom: true },
    { label: 'Ремонт платы', match: ['системной платы', 'компонентный ремонт'], afterDiagnosis: true },
  ],
  'apple:MacBook': [
    { label: 'Замена аккумулятора', match: ['аккумулятор'], asFrom: true },
    { label: 'Замена клавиатуры', match: ['клавиатур'], asFrom: true },
    { label: 'Замена дисплея', match: ['дисплейного модуля'], asFrom: true },
    { label: 'Ремонт USB-C', match: ['usb-c', 'thunderbolt'], asFrom: true },
    { label: 'Чистка и охлаждение', match: ['профилактик', 'кулер'], asFrom: true },
    { label: 'Ремонт платы', match: ['материнской платы'], afterDiagnosis: true },
  ],
  'apple:iMac': [
    { label: 'Замена дисплея', match: ['стекла', 'дисплейного модуля'], asFrom: true },
    { label: 'Замена накопителя', match: ['hdd', 'ssd'], asFrom: true },
    { label: 'Профилактика охлаждения', match: ['охлажден'], asFrom: true },
    { label: 'Ремонт платы', match: ['материнской платы'], afterDiagnosis: true },
  ],
  notebook: [
    { label: 'Замена матрицы', match: ['матриц'], asFrom: true },
    { label: 'Замена аккумулятора', match: ['аккумулятор'] },
    { label: 'Чистка и охлаждение', match: ['чистк', 'охлажден', 'термо'], asFrom: true },
    { label: 'Замена клавиатуры', match: ['клавиатур'], asFrom: true },
    { label: 'Замена SSD / RAM', match: ['ssd', 'nvme', 'ram'] },
    { label: 'Ремонт разъёма питания', match: ['разъёма питания', 'разъема питания'], asFrom: true },
    { label: 'Ремонт платы', match: ['материнской платы', 'компонентный ремонт'], afterDiagnosis: true },
  ],
  pc: [
    { label: 'Комплексная чистка', match: ['чистк', 'обслуживан'], asFrom: true },
    { label: 'Установка SSD / RAM', match: ['ssd', 'hdd', 'ram', 'nvme'] },
    { label: 'Замена блока питания', match: ['блок питания'] },
    { label: 'Сборка ПК', match: ['сборка'] },
    { label: 'Ремонт платы', match: ['материнской платы', 'компонентный ремонт'], afterDiagnosis: true },
  ],
  tablet: [
    { label: 'Замена дисплея', match: ['lcd', 'матриц', 'дисплейного'], asFrom: true },
    { label: 'Замена тачскрина', match: ['тачскрин'], asFrom: true },
    { label: 'Замена аккумулятора', match: ['аккумулятор'] },
    { label: 'Ремонт разъёма зарядки', match: ['заряд'], asFrom: true },
    { label: 'Ремонт платы', match: ['компонентный ремонт платы'], afterDiagnosis: true },
  ],
  monoblock: [
    { label: 'Замена матрицы', match: ['матриц'], asFrom: true },
    { label: 'Замена SSD / HDD', match: ['ssd', 'hdd'] },
    { label: 'Профилактика охлаждения', match: ['охлажден'], asFrom: true },
    { label: 'Ремонт платы', match: ['компонентный ремонт платы'], afterDiagnosis: true },
  ],
  software: [
    { label: 'Установка Windows 10/11', match: ['установка и настройка windows 10'] },
    { label: 'Windows с сохранением данных', match: ['сохранением'] },
    { label: 'Сброс пароля Windows', match: ['сброс пароля'] },
    { label: 'Настройка macOS', match: ['macos'], asFrom: true },
    { label: 'Настройка «под ключ»', match: ['под ключ'], asFrom: true },
  ],
}

function hay(item: CatalogPrice) {
  return `${item.name} ${item.group || ''}`.toLocaleLowerCase('ru-RU')
}

function matchesSpec(item: CatalogPrice, spec: HomepagePriceSpec) {
  const text = hay(item)
  return spec.match.some((token) => text.includes(token.toLocaleLowerCase('ru-RU')))
}

function priceFor(item: CatalogPrice, asFrom?: boolean) {
  if (item.price_type === 'on_request' || item.price_type === 'free') return catalogPriceLabel(item)
  if (!asFrom) return catalogPriceLabel(item)
  const amount = catalogAmount(item)
  if (amount == null) return catalogPriceLabel(item)
  return catalogPriceLabel({
    price_type: 'from',
    price_from: amount,
    price_to: null,
    price_fixed: null,
  })
}

export function homepagePriceRows(items: CatalogPrice[], tabId: string, appleSub = 'iPhone'): HomepagePriceRow[] {
  const key = tabId === 'apple' ? `apple:${appleSub}` : tabId
  const specs = SPECS[key] || []
  const rows: HomepagePriceRow[] = []
  const used = new Set<string>()

  for (const spec of specs) {
    const found = items.filter((item) => matchesSpec(item, spec) && !isCatalogDiagnostic(item) && !used.has(item.key || item.name))
    if (!found.length) continue
    found.forEach((item) => used.add(item.key || item.name))
    if (spec.afterDiagnosis) {
      rows.push({
        key: spec.label,
        label: spec.label,
        priceLabel: 'после диагностики',
        afterDiagnosis: true,
      })
      continue
    }
    const collapsed = collapsePriceVariants(found)
    const representative = collapsed[0]
    if (!representative) continue
    rows.push({
      key: spec.label,
      label: spec.label,
      priceLabel: priceFor(representative, spec.asFrom || collapsed.length > 1),
    })
  }
  return rows
}
