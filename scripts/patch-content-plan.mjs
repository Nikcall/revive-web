import { readFile, writeFile } from 'node:fs/promises'

const file = new URL('../cms/seed/content.json', import.meta.url)
const data = JSON.parse(await readFile(file, 'utf8'))
const home = data.pages.find((p) => p.slug === 'home')
const reviewsIdx = home.blocks.findIndex((b) => b.type === 'reviews')
if (reviewsIdx >= 0 && !home.blocks.some((b) => b.type === 'visit_info')) {
  home.blocks.splice(reviewsIdx + 1, 0, { type: 'visit_info', visible: true })
}

const extraServices = [
  {
    slug: 'remont-ipad',
    name: 'iPad',
    h1: 'Ремонт iPad в Сургуте',
    short_description: 'Замена дисплея, аккумулятора и разъёма зарядки на iPad, mini, Air и Pro.',
    hero_description: 'Ремонтируем базовые iPad, mini, Air и Pro, включая модели на M-чипах. Замена дисплейного модуля, аккумулятора, USB-C и Lightning. Диагностика без разборки бесплатна. Срок и цена зависят от модели и подтверждаются до работ.',
    icon: '/images/icons/tablet.svg',
    price_from: 1500,
    diagnostic_price: 0,
    warranty: 'до 6 месяцев',
    turnaround: '1–3 дня',
    problems: ['Разбит экран или не работает тач', 'Быстро садится аккумулятор', 'Не заряжается', 'После падения или влаги'],
    photos: ['/images/workshop/apple.jpg'],
    hero_image: '',
    seo_title: 'Ремонт iPad в Сургуте — замена экрана и аккумулятора — REVIVE',
    seo_description: 'Ремонт iPad, iPad Air и iPad Pro в Сургуте: дисплей, аккумулятор, USB-C. Диагностика бесплатна при ремонте, гарантия до 6 месяцев.',
    sort: 5,
    blocks: [
      { type: 'popular_services', visible: true },
      { type: 'cta', visible: true, title: 'Записаться на ремонт iPad', subtitle: 'Оставьте номер — перезвоним и уточним модель.', cta_text: 'Оставить заявку', cta_href: '#order' },
    ],
  },
  {
    slug: 'remont-imac',
    name: 'iMac',
    h1: 'Ремонт iMac в Сургуте',
    short_description: 'Диагностика, замена накопителя, матрицы и компонентный ремонт iMac.',
    hero_description: 'Диагностируем и ремонтируем iMac: накопитель, оперативная память, матрица, питание и системная плата. Для моделей с клееной матрицей срок и стоимость подтверждаем после осмотра. Диагностика — по прайсу, работы согласовываем заранее.',
    icon: '/images/icons/monoblock.svg',
    price_from: 2490,
    diagnostic_price: 2490,
    warranty: 'до 6 месяцев',
    turnaround: '1–5 дней',
    problems: ['Не включается', 'Нет изображения', 'Сильный нагрев', 'Медленно работает, щёлкает диск'],
    photos: ['/images/workshop/apple.jpg'],
    hero_image: '',
    seo_title: 'Ремонт iMac в Сургуте — REVIVE',
    seo_description: 'Ремонт iMac в Сургуте: диагностика, SSD, матрица, компонентный ремонт платы. Честная смета до начала работ, гарантия до 6 месяцев.',
    sort: 6,
    blocks: [
      { type: 'popular_services', visible: true },
      { type: 'cta', visible: true, title: 'Записаться на ремонт iMac', cta_text: 'Оставить заявку', cta_href: '#order' },
    ],
  },
  {
    slug: 'ustanovka-po',
    name: 'ПО и софт',
    h1: 'Установка Windows и настройка ПО в Сургуте',
    short_description: 'Windows, macOS, драйверы, Office и профессиональные программы. Лицензии клиента.',
    hero_description: 'Ставим и настраиваем Windows 10/11, macOS и Linux, переносим данные, ставим драйверы и рабочие программы. Платные лицензии предоставляет клиент или покупаются отдельно — REVIVE ставит только легальное ПО.',
    icon: '/images/icons/pc.svg',
    price_from: 1490,
    diagnostic_price: 0,
    warranty: 'до 6 месяцев',
    turnaround: 'от 2 часов',
    problems: ['Не загружается система', 'Нужно сохранить данные при переустановке', 'Сброс пароля Windows', 'Настройка Office, Adobe, AutoCAD'],
    photos: ['/images/workshop/pc.jpg'],
    hero_image: '',
    seo_title: 'Установка Windows и настройка ПО в Сургуте — REVIVE',
    seo_description: 'Установка Windows 10/11, настройка macOS, драйверов и программ в Сургуте. Перенос данных, легальное ПО, выезд мастера.',
    sort: 7,
    blocks: [
      { type: 'popular_services', visible: true },
      { type: 'cta', visible: true, title: 'Заказать установку ПО', cta_text: 'Оставить заявку', cta_href: '#order' },
    ],
  },
  {
    slug: 'dopolnitelnye-uslugi',
    name: 'Доп. услуги',
    h1: 'Восстановление данных, выезд и доп. услуги в Сургуте',
    short_description: 'Копирование и восстановление данных, выезд мастера, приставки, настройка сети.',
    hero_description: 'Копируем и восстанавливаем данные, выезжаем по Сургуту, настраиваем Wi‑Fi и принтеры, обслуживаем PS4/PS5 и Xbox. Сложные случаи с физически неисправным накопителем оцениваем отдельно.',
    icon: '/images/icons/pc.svg',
    price_from: 990,
    diagnostic_price: 0,
    warranty: 'до 6 месяцев',
    turnaround: 'в день обращения или 1–3 дня',
    problems: ['Нужно забрать технику из дома', 'Удалены файлы или не открывается диск', 'Не работает принтер или Wi‑Fi', 'Чистка и ремонт игровой приставки'],
    photos: ['/images/workshop/diagnostics.jpg'],
    hero_image: '',
    seo_title: 'Выезд мастера и восстановление данных в Сургуте — REVIVE',
    seo_description: 'Выезд мастера по Сургуту, копирование и восстановление данных, настройка сети и ремонт игровых приставок. Оценка до начала работ.',
    sort: 8,
    blocks: [
      { type: 'popular_services', visible: true },
      { type: 'cta', visible: true, title: 'Оставить заявку на услугу', cta_text: 'Оставить заявку', cta_href: '#order' },
    ],
  },
]

for (const service of extraServices) {
  const idx = data.services.findIndex((item) => item.slug === service.slug)
  if (idx >= 0) data.services[idx] = { ...data.services[idx], ...service }
  else data.services.push(service)
}

const extras = {
  'remont-noutbukov': {
    turnaround: '1–3 дня',
    problems: ['Греется и шумит', 'Не включается', 'Разбита матрица', 'Не работает клавиатура', 'После залития'],
    photos: ['/images/workshop/laptop.jpg'],
  },
  'remont-kompyuterov': {
    turnaround: 'от нескольких часов до 3 дней',
    problems: ['Нет изображения', 'Синий экран', 'Не стартует', 'Нужен апгрейд SSD/RAM', 'Сборка ПК'],
    photos: ['/images/workshop/pc.jpg'],
  },
  'remont-smartfonov': {
    turnaround: 'от 30 минут до 2 дней',
    problems: ['Разбит экран', 'Не заряжается', 'После воды', 'Быстро садится батарея', 'Не работает камера'],
    photos: ['/images/workshop/phone.jpg'],
  },
  'remont-planshetov': {
    turnaround: '1–3 дня',
    problems: ['Не работает тач', 'Разбит дисплей', 'Не держит заряд', 'После падения'],
    photos: ['/images/workshop/phone.jpg'],
  },
}

for (const [slug, extra] of Object.entries(extras)) {
  const service = data.services.find((item) => item.slug === slug)
  if (!service) continue
  Object.assign(service, extra)
  service.blocks = (service.blocks || []).filter((b) => b.type !== 'service_advantages')
}

await writeFile(file, `${JSON.stringify(data, null, 2)}\n`)
console.log('home', home.blocks.map((b) => b.type).join(' → '))
console.log('services', data.services.map((s) => s.slug).join(', '))
