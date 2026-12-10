import type { CatalogPrice } from '#shared/catalog'

export type QuizProblem = {
  id: string
  label: string
  keywords: string[]
  unknown?: boolean
}

export const QUIZ_PROBLEMS: Record<string, QuizProblem[]> = {
  smartphone: [
    { id: 'screen', label: 'Разбит экран / не работает тач', keywords: ['диспле', 'тачскрин', 'сенсор'] },
    { id: 'charge', label: 'Не заряжается', keywords: ['разъём питания', 'разъема питания', 'заряд'] },
    { id: 'battery', label: 'Быстро разряжается', keywords: ['аккумулятор'] },
    { id: 'water', label: 'Залили водой', keywords: ['жидкост', 'вод'] },
    { id: 'sound', label: 'Нет звука или не работает микрофон', keywords: ['динамик', 'микрофон', 'аудио'] },
    { id: 'camera', label: 'Не работает камера', keywords: ['камер'] },
    { id: 'buttons', label: 'Не работают кнопки', keywords: ['кноп'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  iphone: [
    { id: 'screen', label: 'Разбит экран', keywords: ['диспле'] },
    { id: 'battery', label: 'Быстро разряжается', keywords: ['аккумулятор'] },
    { id: 'charge', label: 'Не заряжается', keywords: ['заряд', 'usb-c', 'lightning', 'разъём'] },
    { id: 'water', label: 'Залили водой', keywords: ['жидкост'] },
    { id: 'camera', label: 'Не работает камера', keywords: ['камер'] },
    { id: 'sound', label: 'Нет звука или микрофон', keywords: ['динамик', 'микрофон'] },
    { id: 'face', label: 'Не работает Face ID', keywords: ['face id'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  tablet: [
    { id: 'screen', label: 'Разбит экран / не работает тач', keywords: ['диспле', 'тачскрин', 'lcd', 'матриц'] },
    { id: 'charge', label: 'Не заряжается', keywords: ['заряд'] },
    { id: 'battery', label: 'Быстро разряжается', keywords: ['аккумулятор'] },
    { id: 'dead', label: 'Не включается', keywords: ['компонентн', 'плат'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  ipad: [
    { id: 'screen', label: 'Разбит экран / не работает тач', keywords: ['тачскрин', 'диспле', 'lcd'] },
    { id: 'battery', label: 'Быстро разряжается', keywords: ['аккумулятор'] },
    { id: 'charge', label: 'Не заряжается', keywords: ['usb-c', 'lightning'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  notebook: [
    { id: 'dead', label: 'Не включается', keywords: ['питани', 'bios', 'плат', 'bga'] },
    { id: 'charge', label: 'Не заряжается', keywords: ['разъём питания', 'разъема питания', 'заряд'] },
    { id: 'overheat', label: 'Перегревается', keywords: ['чистк', 'охлажден', 'термо'] },
    { id: 'slow', label: 'Тормозит / зависает', keywords: ['ssd', 'ram', 'nvme'] },
    { id: 'screen', label: 'Разбит экран', keywords: ['матриц'] },
    { id: 'water', label: 'Залили жидкостью', keywords: ['жидкост'] },
    { id: 'keyboard', label: 'Не работает клавиатура', keywords: ['клавиатур'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  macbook: [
    { id: 'battery', label: 'Не держит заряд', keywords: ['аккумулятор'] },
    { id: 'keyboard', label: 'Не работает клавиатура', keywords: ['клавиатур'] },
    { id: 'screen', label: 'Проблемы с экраном', keywords: ['диспле'] },
    { id: 'charge', label: 'Не заряжается', keywords: ['usb-c', 'thunderbolt', 'заряд', 'power delivery'] },
    { id: 'overheat', label: 'Греется / шумит', keywords: ['кулер', 'профилактик'] },
    { id: 'dead', label: 'Не включается', keywords: ['плат', 'bga', 'жидкост'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  pc: [
    { id: 'dead', label: 'Не включается', keywords: ['материнск', 'питани', 'бга'] },
    { id: 'nosignal', label: 'Нет изображения', keywords: ['видеокарт', 'материнск'] },
    { id: 'slow', label: 'Тормозит, нужен апгрейд', keywords: ['ssd', 'hdd', 'ram', 'сборк'] },
    { id: 'clean', label: 'Нужна чистка', keywords: ['обслуживан', 'стресс'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  monoblock: [
    { id: 'dead', label: 'Не включается', keywords: ['компонентн', 'плат'] },
    { id: 'screen', label: 'Нет изображения / треснул экран', keywords: ['матриц', 'подсветк'] },
    { id: 'slow', label: 'Тормозит', keywords: ['hdd', 'ssd', 'ram'] },
    { id: 'overheat', label: 'Греется', keywords: ['охлажден'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  imac: [
    { id: 'dead', label: 'Не включается', keywords: ['компонентн', 'плат'] },
    { id: 'screen', label: 'Проблемы с экраном', keywords: ['стекл', 'диспле'] },
    { id: 'slow', label: 'Тормозит, нужна замена диска', keywords: ['hdd', 'ssd'] },
    { id: 'overheat', label: 'Греется', keywords: ['охлажден'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
  software: [
    { id: 'windows', label: 'Нужно поставить Windows', keywords: ['windows 10', 'windows 11', 'установка и настройка windows'] },
    { id: 'keepdata', label: 'Переустановить систему и сохранить данные', keywords: ['сохранением'] },
    { id: 'password', label: 'Сброс пароля Windows', keywords: ['парол'] },
    { id: 'macos', label: 'Настройка Mac', keywords: ['macos'] },
    { id: 'unknown', label: 'Другая задача по программам', keywords: [], unknown: true },
  ],
  additional: [
    { id: 'visit', label: 'Нужен забор техники', keywords: ['забор', 'выезд', 'доставк'] },
    { id: 'data', label: 'Восстановить или перенести данные', keywords: ['данн', 'копирован', 'клонир'] },
    { id: 'wifi', label: 'Настроить Wi‑Fi или принтер', keywords: ['wi-fi', 'роутер', 'принтер'] },
    { id: 'console', label: 'Ремонт игровой приставки', keywords: ['пристав', 'геймпад', 'hdmi'] },
    { id: 'unknown', label: 'Другая проблема', keywords: [], unknown: true },
  ],
}

export function isDiagnosticItem(item: CatalogPrice) {
  const name = `${item.name} ${item.group || ''}`.toLocaleLowerCase('ru-RU')
  return item.price_type === 'free' || name.includes('диагностик')
}

export function matchProblemItems(items: CatalogPrice[], problem: QuizProblem) {
  if (problem.unknown || !problem.keywords.length) return []
  return items.filter((item) => {
    if (isDiagnosticItem(item)) return false
    const hay = `${item.name} ${item.group || ''}`.toLocaleLowerCase('ru-RU')
    return problem.keywords.some((keyword) => hay.includes(keyword))
  })
}
