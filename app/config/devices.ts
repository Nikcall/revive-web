/**
 * Единый источник DEVICE_MAP для PriceTable, QuizCalculator и навигации.
 * Не импортировать на сервере (только клиентские компоненты).
 */

export interface DeviceOption {
  crm: string
  label: string
  id: string
}

export const DEVICE_MAP: DeviceOption[] = [
  { crm: 'Смартфоны (Samsung, Xiaomi, Android)', label: 'Смартфон', id: 'smartphone' },
  { crm: 'Планшеты Android', label: 'Планшет', id: 'tablet' },
  { crm: 'ПО / Windows / macOS', label: 'ПО / софт', id: 'software' },
  { crm: 'iPhone', label: 'iPhone', id: 'iphone' },
  { crm: 'iPad', label: 'iPad', id: 'ipad' },
  { crm: 'MacBook', label: 'MacBook', id: 'macbook' },
  { crm: 'iMac', label: 'iMac', id: 'imac' },
  { crm: 'Ноутбуки', label: 'Ноутбук', id: 'notebook' },
  { crm: 'Системные блоки / ПК', label: 'Системный блок', id: 'pc' },
  { crm: 'Моноблоки', label: 'Моноблок', id: 'monoblock' },
  { crm: 'Дополнительные услуги', label: 'Доп. услуги', id: 'additional' },
]

/** Главный подбор: мобильные сверху, компьютеры снизу. */
export const FEATURED_DEVICE_IDS = ['smartphone', 'iphone', 'tablet', 'notebook', 'macbook', 'pc'] as const
export const OTHER_DEVICE_IDS = ['ipad', 'imac', 'monoblock', 'software', 'additional'] as const

export const DEVICE_HINTS: Record<string, string> = {
  smartphone: 'Samsung · Xiaomi · Honor',
  iphone: '11–16 · SE',
  tablet: 'Android · Huawei · Samsung',
  notebook: 'ASUS · Acer · Lenovo · MSI',
  macbook: 'Air · Pro',
  pc: 'Диагностика · ремонт · апгрейд',
  ipad: 'Air · Pro · mini',
  imac: '21″ · 24″ · 27″',
  monoblock: 'Lenovo · HP · ASUS',
  software: 'Windows · драйверы · данные',
  additional: 'Забор · данные · приставки',
}

export const SERVICE_CATALOG = [
  { id: 'smartphone', title: 'Смартфон', href: '/remont-smartfonov', image: '/images/media/smartphone.jpg', hint: 'Samsung · Xiaomi · Honor' },
  { id: 'iphone', title: 'iPhone', href: '/remont-iphone', image: '/images/media/smartphone.jpg', hint: '11–16 · SE' },
  { id: 'tablet', title: 'Планшет', href: '/remont-planshetov', image: '/images/media/tablet.jpg', hint: 'Android · Samsung · Huawei' },
  { id: 'ipad', title: 'iPad', href: '/remont-ipad', image: '/images/media/tablet.jpg', hint: 'iPad · Air · mini · Pro' },
  { id: 'notebook', title: 'Ноутбук', href: '/remont-noutbukov', image: '/images/media/laptop.jpg', hint: 'ASUS · Acer · Lenovo · MSI' },
  { id: 'macbook', title: 'MacBook', href: '/remont-macbook', image: '/images/media/device-macbook-v2.webp', hint: 'Air · Pro' },
  { id: 'pc', title: 'Системный блок', href: '/remont-kompyuterov', image: '/images/media/computer.jpg', hint: 'Диагностика · ремонт · апгрейд' },
  { id: 'monoblock', title: 'Моноблок', href: '/remont-monoblokov', image: '/images/media/monoblock.jpg', hint: 'iMac · ASUS · Lenovo' },
  { id: 'software', title: 'ПО и настройка', href: '/ustanovka-po', image: '/images/media/software.jpg', hint: 'Windows · драйверы · восстановление' },
  { id: 'additional', title: 'Обслуживание', href: '/chistka-noutbuka', image: '/images/media/maintenance.jpg', hint: 'Чистка · ТО · перенос данных' },
] as const

export function devicesByIds(ids: readonly string[]): DeviceOption[] {
  const map = new Map(DEVICE_MAP.map((item) => [item.id, item]))
  return ids.flatMap((id) => {
    const item = map.get(id)
    return item ? [item] : []
  })
}

export const SLUG_TO_DEVICE_ID: Record<string, string> = {
  'remont-noutbukov': 'notebook',
  'remont-macbook': 'macbook',
  'remont-kompyuterov': 'pc',
  'remont-monoblokov': 'monoblock',
  'remont-smartfonov': 'smartphone',
  'remont-planshetov': 'tablet',
  'remont-iphone': 'iphone',
  'remont-ipad': 'ipad',
  'remont-imac': 'imac',
  'ustanovka-po': 'software',
  'dopolnitelnye-uslugi': 'additional',
  'chistka-noutbuka': 'notebook',
  'remont-materinskoi-platy': 'pc',
  'chistka-kompyutera': 'pc',
  'sborka-igrovogo-pk': 'pc',
  'vyezd-mastera': 'additional',
}

export function deviceIdFromSlug(slug?: string | null) {
  const value = String(slug || '').replace(/^\/+|\/+$/g, '')
  if (!value) return ''
  if (DEVICE_MAP.some((item) => item.id === value)) return value
  return SLUG_TO_DEVICE_ID[value] || ''
}

export interface DeviceTab {
  id: string
  label: string
  categories: string[]
}

export const PRICE_CHIPS = [
  { id: 'smartphone', label: 'Смартфоны', tab: 'smartphone', image: '/images/media/device-phone-samsung-v2.webp' },
  { id: 'iphone', label: 'iPhone', tab: 'apple', sub: 'iPhone', image: '/images/media/device-iphone.webp' },
  { id: 'tablet', label: 'Планшеты', tab: 'tablet', image: '/images/media/device-tablet-v2.webp' },
  { id: 'ipad', label: 'iPad', tab: 'apple', sub: 'iPad', image: '/images/media/tablet.jpg' },
  { id: 'notebook', label: 'Ноутбуки', tab: 'notebook', image: '/images/media/device-laptop-v2.webp' },
  { id: 'macbook', label: 'MacBook', tab: 'apple', sub: 'MacBook', image: '/images/media/device-macbook-v2.webp' },
  { id: 'pc', label: 'Компьютеры', tab: 'pc', image: '/images/media/device-pc-tower-v2.webp' },
  { id: 'monoblock', label: 'Моноблоки', tab: 'monoblock', image: '/images/media/device-pc.webp' },
  { id: 'imac', label: 'iMac', tab: 'apple', sub: 'iMac', image: '/images/media/monoblock.jpg' },
  { id: 'software', label: 'ПО и настройка', tab: 'software', image: '/images/media/software.jpg' },
  { id: 'additional', label: 'Доп. услуги', tab: 'additional', image: '/images/media/maintenance.jpg' },
] as const

export const DEVICE_TABS: DeviceTab[] = [
  { id: 'smartphone', label: 'Смартфоны', categories: ['Смартфоны (Samsung, Xiaomi, Android)'] },
  { id: 'apple', label: 'Apple', categories: ['iPhone', 'iPad', 'MacBook', 'iMac'] },
  { id: 'notebook', label: 'Ноутбуки', categories: ['Ноутбуки'] },
  { id: 'pc', label: 'Компьютеры', categories: ['Системные блоки / ПК'] },
  { id: 'tablet', label: 'Планшеты', categories: ['Планшеты Android'] },
  { id: 'monoblock', label: 'Моноблоки', categories: ['Моноблоки'] },
  { id: 'software', label: 'ПО', categories: ['ПО / Windows / macOS'] },
  { id: 'additional', label: 'Доп. услуги', categories: ['Дополнительные услуги'] },
]

export const APPLE_SUB_TABS = [
  { id: 'iPhone', label: 'iPhone' },
  { id: 'iPad', label: 'iPad' },
  { id: 'MacBook', label: 'MacBook' },
  { id: 'iMac', label: 'iMac' },
]

export interface IphoneModel {
  id: string
  label: string
  suffix: string
}

export const IPHONE_MODELS: IphoneModel[] = [
  { id: '7', label: 'iPhone 7', suffix: 'До 8' },
  { id: '8', label: 'iPhone 8', suffix: 'До 8' },
  { id: 'SE2', label: 'iPhone SE 2', suffix: 'До 8' },
  { id: 'X', label: 'iPhone X', suffix: 'X–13' },
  { id: 'XS', label: 'iPhone XS', suffix: 'X–13' },
  { id: 'XR', label: 'iPhone XR', suffix: 'X–13' },
  { id: 'SE3', label: 'iPhone SE 3', suffix: 'X–13' },
  { id: '11', label: 'iPhone 11', suffix: 'X–13' },
  { id: '12', label: 'iPhone 12', suffix: 'X–13' },
  { id: '13', label: 'iPhone 13', suffix: 'X–13' },
  { id: '14', label: 'iPhone 14', suffix: '14–15' },
  { id: '15', label: 'iPhone 15', suffix: '14–15' },
  { id: '16', label: 'iPhone 16', suffix: '16' },
  { id: '16pro', label: 'iPhone 16 Pro', suffix: '16 Pro' },
  { id: '17', label: 'iPhone 17', suffix: '17' },
  { id: '17pro', label: 'iPhone 17 Pro', suffix: '17 Pro' },
]

export interface IpadGroup {
  id: string
  label: string
  group: string
}

export const IPAD_GROUPS: IpadGroup[] = [
  { id: 'mini', label: 'iPad / iPad mini', group: 'iPad / iPad mini' },
  { id: 'air', label: 'iPad Air', group: 'iPad Air (включая M1–M4)' },
  { id: 'pro', label: 'iPad Pro', group: 'iPad Pro (включая M1–M5)' },
]

export const CATEGORY_LABELS: Record<string, string> = {
  iPhone: 'iPhone',
  iPad: 'iPad',
  MacBook: 'MacBook',
  iMac: 'iMac',
  'Ноутбуки': 'Ноутбук',
  'Системные блоки / ПК': 'ПК',
  'Моноблоки': 'Моноблок',
  'Смартфоны (Samsung, Xiaomi, Android)': 'Samsung/Xiaomi',
  'Планшеты Android': 'Планшет',
  'ПО / Windows / macOS': 'ПО',
  'Дополнительные услуги': 'Доп. услуги',
}
