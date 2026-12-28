<script setup lang="ts">
import { iconSvg } from '~/config/icons'
import { SLUG_TO_DEVICE_ID } from '~/config/devices'

const route = useRoute()
const { content, serviceBySlug } = await useCms()
const reserved = new Set(['prices', 'contacts', 'api', 'qr', 'privacy', 'oferta', 'return', 'uslugi', 'b2b', 'track'])
const slug = String(route.params.slug || '')
const { priceItems } = await useCatalog()
const { cases } = await useCases({ limit: 50 })
const pagePrices = computed(() => {
  // Чистка ноутбука — отдельная посадочная страница, а в каталоге её
  // позиции входят в общую категорию «Ноутбуки».
  if (slug === 'chistka-noutbuka') {
    const notebookItems = priceItems.value.filter((item) => item.category_name === 'Ноутбуки')
    const cleaningItems = notebookItems.filter((item) =>
      /(чистк|охлаждени|термоинтерфейс|термопаст|жидкий металл)/i.test(`${item.group} ${item.name}`),
    )
    return cleaningItems.length ? cleaningItems : notebookItems
  }

  // В старом каталоге MacBook и ноутбуки имели общий адрес.
  if (slug === 'remont-macbook' || slug === 'remont-noutbukov') {
    const category = slug === 'remont-macbook' ? 'MacBook' : 'Ноутбуки'
    return priceItems.value.filter(item => item.category_name === category)
  }

  // WEB-002: новые посадочные страницы собирают релевантные позиции
  // из существующих категорий прайса, не дублируя строки каталога.
  const web002Filters: Record<string, { category: string; pattern: RegExp }> = {
    'remont-materinskoi-platy': { category: 'Системные блоки / ПК', pattern: /(материнской платы|BIOS|BGA|сокет|компонентном)/i },
    'chistka-kompyutera': { category: 'Системные блоки / ПК', pattern: /(обслуживан|охлаждени|стресс-тест|SMART|термопаст|чистк)/i },
    'sborka-igrovogo-pk': { category: 'Системные блоки / ПК', pattern: /(сборк|замена|установка|настройка видеокарты)/i },
    'vyezd-mastera': { category: 'Дополнительные услуги', pattern: /(выезд|забор|доставк|перенос)/i },
  }
  const web002Filter = web002Filters[slug]
  if (web002Filter) {
    const categoryItems = priceItems.value.filter((item) => item.category_name === web002Filter.category)
    const matched = categoryItems.filter((item) => web002Filter.pattern.test(`${item.group} ${item.name}`))
    return matched.length ? matched : categoryItems
  }

  return priceItems.value.filter((item) => item.service_slug === slug || item.landing_path === `/${slug}`)
})

if (reserved.has(slug)) {
  throw createError({ statusCode: 404, statusMessage: 'Not found' })
}

const service = computed(() => serviceBySlug(slug))
if (!service.value) {
  throw createError({ statusCode: 404, statusMessage: 'Услуга не найдена' })
}

const defaultBlocks = computed(() => {
  const blocks = [...(service.value!.blocks || [])].filter((b: any) => b.type !== 'quiz' && b.type !== 'faq' && b.type !== 'popular_services')
  const types = new Set(blocks.map((b: any) => b.type))
  const extra: any[] = []
  if (service.value?.faq?.length) {
    extra.push({ type: 'faq' })
  }
  if (!types.has('track_cta')) {
    extra.push({ type: 'track_cta' })
  }
  return [...blocks, ...extra]
})

const { reachGoal } = useAnalytics()
const showRepairHelp = [
  'remont-kompyuterov', 'remont-noutbukov',
  'remont-materinskoi-platy', 'chistka-kompyutera', 'sborka-igrovogo-pk', 'vyezd-mastera',
].includes(slug)
const contacts = computed(() => content.value.settings)
function trackHeroContact(channel: string) {
  reachGoal('contact_click', { channel, service: slug, placement: 'service_hero' })
}

const deviceId = computed(() => SLUG_TO_DEVICE_ID[slug] || '')
const messengerHref = computed(() => content.value.settings.whatsapp || content.value.settings.telegram || '#order')
const heroShot = computed(() => {
  const map: Record<string, string> = {
    'remont-noutbukov': '/images/media/laptop.jpg',
    'remont-macbook': '/images/media/macbook.jpg',
    'chistka-noutbuka': '/images/media/maintenance.jpg',
    'remont-smartfonov': '/images/media/smartphone-samsung-workshop.png',
    'remont-iphone': '/images/media/iphone-workshop.png',
    'remont-planshetov': '/images/media/tablet.jpg',
    'remont-ipad': '/images/media/ipad-workshop.png',
    'remont-kompyuterov': '/images/media/computer.jpg',
    'remont-monoblokov': '/images/media/monoblock-workshop.png',
    'remont-imac': '/images/media/monoblock.jpg',
    'ustanovka-po': '/images/media/software.jpg',
    'dopolnitelnye-uslugi': '/images/media/hero-workshop.jpg',
    'remont-materinskoi-platy': '/images/media/board-repair.jpg',
    'chistka-kompyutera': '/images/media/maintenance.jpg',
    'sborka-igrovogo-pk': '/images/media/computer.jpg',
    'vyezd-mastera': '/images/media/visit-handover-v2.png',
  }
  return map[slug] || service.value.icon || '/images/media/hero-workshop.jpg'
})
const eyebrow = computed(() => service.value.name === 'Ноутбуки' ? 'Ремонт ноутбуков' : service.value.h1.replace(/\s+в Сургуте\.?$/i, ''))

const serviceFaq = computed(() => service.value?.faq || [])

usePageSeo({
  title: service.value.seo_title,
  description: service.value.seo_description,
  canonical: `/${service.value.slug}`,
  ogImage: heroShot.value,
})

const crumbItems = computed(() => {
  if (slug === 'chistka-noutbuka') {
    return [
      { name: 'Главная', href: '/' },
      { name: 'Ремонт ноутбуков', href: '/remont-noutbukov' },
      { name: 'Чистка ноутбука', href: '/chistka-noutbuka' },
    ]
  }
  if (slug === 'remont-macbook') {
    return [
      { name: 'Главная', href: '/' },
      { name: 'Ремонт ноутбуков', href: '/remont-noutbukov' },
      { name: 'Ремонт MacBook', href: '/remont-macbook' },
    ]
  }
  const web002Parents: Record<string, { name: string; href: string }> = {
    'remont-materinskoi-platy': { name: 'Ремонт компьютеров', href: '/remont-kompyuterov' },
    'chistka-kompyutera': { name: 'Ремонт компьютеров', href: '/remont-kompyuterov' },
    'sborka-igrovogo-pk': { name: 'Ремонт компьютеров', href: '/remont-kompyuterov' },
    'vyezd-mastera': { name: 'Дополнительные услуги', href: '/dopolnitelnye-uslugi' },
  }
  const parent = web002Parents[slug]
  if (parent) {
    return [
      { name: 'Главная', href: '/' },
      parent,
      { name: service.value.h1.replace(/\s+в Сургуте\.?$/i, ''), href: `/${service.value.slug}` },
    ]
  }
  return [
    { name: 'Главная', href: '/' },
    { name: 'Ремонт', href: '/#services' },
    { name: service.value.h1.replace(/\s+в Сургуте\.?$/i, ''), href: `/${service.value.slug}` },
  ]
})

useBreadcrumb(crumbItems.value)

const { public: { siteUrl } } = useRuntimeConfig()
const reqUrl = useRequestURL()
const baseUrl = (siteUrl && !siteUrl.includes('localhost')) ? siteUrl : `${reqUrl.protocol}//${reqUrl.host}`

if (serviceFaq.value.length) {
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: serviceFaq.value.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: { '@type': 'Answer', text: item.answer },
    })),
  })
}

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: service.value.h1,
  description: service.value.hero_description || service.value.short_description,
  url: `${baseUrl}/${service.value.slug}`,
  serviceType: service.value.name,
  provider: {
    '@type': 'RepairService',
    name: 'REVIVE',
    url: baseUrl,
    telephone: content.value.settings.phone_href.replace(/^tel:/, ''),
  },
  areaServed: {
    '@type': 'City',
    name: 'Сургут',
  },
  ...(service.value.price_from > 0 ? {
    offers: {
      '@type': 'AggregateOffer',
      lowPrice: service.value.price_from,
      priceCurrency: 'RUB',
      offerCount: pagePrices.value.length || 1,
    },
  } : {}),
})



const related = computed(() => {
  const map: Record<string, { href: string; label: string }[]> = {
    'remont-noutbukov': [
      { href: '/remont-macbook', label: 'Ремонт MacBook' },
      { href: '/chistka-noutbuka', label: 'Чистка ноутбука' },
      { href: '/ustanovka-po', label: 'Установка Windows' },
      { href: '/prices?device=notebook', label: 'Цены на ноутбуки' },
    ],
    'remont-macbook': [
      { href: '/remont-noutbukov', label: 'Ремонт ноутбуков' },
      { href: '/chistka-noutbuka', label: 'Чистка ноутбука' },
      { href: '/remont-imac', label: 'Ремонт iMac' },
      { href: '/prices?device=macbook', label: 'Цены на MacBook' },
    ],
    'remont-kompyuterov': [
      { href: '/remont-materinskoi-platy', label: 'Ремонт материнских плат ПК' },
      { href: '/chistka-kompyutera', label: 'Чистка компьютера от пыли' },
      { href: '/sborka-igrovogo-pk', label: 'Сборка и апгрейд игрового ПК' },
      { href: '/remont-monoblokov', label: 'Ремонт моноблоков' },
      { href: '/ustanovka-po', label: 'Установка ПО' },
      { href: '/prices?device=pc', label: 'Цены на компьютеры' },
    ],
    'remont-monoblokov': [
      { href: '/remont-kompyuterov', label: 'Ремонт компьютеров' },
      { href: '/remont-imac', label: 'Ремонт iMac' },
      { href: '/prices?device=monoblock', label: 'Цены на моноблоки' },
    ],
    'remont-smartfonov': [
      { href: '/remont-iphone', label: 'Ремонт iPhone' },
      { href: '/remont-planshetov', label: 'Ремонт планшетов' },
      { href: '/prices?device=smartphone', label: 'Цены на смартфоны' },
    ],
    'remont-planshetov': [
      { href: '/remont-ipad', label: 'Ремонт iPad' },
      { href: '/remont-smartfonov', label: 'Ремонт смартфонов' },
      { href: '/prices?device=tablet', label: 'Цены на планшеты' },
    ],
    'remont-ipad': [
      { href: '/remont-iphone', label: 'Ремонт iPhone' },
      { href: '/remont-planshetov', label: 'Ремонт планшетов Android' },
      { href: '/prices?device=ipad', label: 'Цены на iPad' },
    ],
    'remont-imac': [
      { href: '/remont-monoblokov', label: 'Ремонт моноблоков' },
      { href: '/remont-noutbukov', label: 'Ремонт ноутбуков и MacBook' },
      { href: '/prices?device=imac', label: 'Цены на iMac' },
    ],
    'ustanovka-po': [
      { href: '/remont-kompyuterov', label: 'Ремонт компьютеров' },
      { href: '/remont-noutbukov', label: 'Ремонт ноутбуков' },
      { href: '/prices?device=software', label: 'Цены на установку ПО' },
    ],
    'dopolnitelnye-uslugi': [
      { href: '/vyezd-mastera', label: 'Выезд мастера по Сургуту' },
      { href: '/contacts', label: 'Передача и забор техники' },
      { href: '/remont-noutbukov', label: 'Ремонт ноутбуков' },
      { href: '/prices?device=additional', label: 'Цены на доп. услуги' },
    ],
    'remont-iphone': [
      { href: '/remont-smartfonov', label: 'Ремонт телефонов Android' },
      { href: '/remont-ipad', label: 'Ремонт iPad' },
      { href: '/prices?device=iphone', label: 'Цены на iPhone' },
    ],
    'chistka-noutbuka': [
      { href: '/remont-noutbukov', label: 'Ремонт ноутбуков' },
      { href: '/ustanovka-po', label: 'Установка Windows' },
      { href: '/prices?device=notebook', label: 'Цены на ноутбуки' },
    ],
    'remont-materinskoi-platy': [
      { href: '/remont-kompyuterov', label: 'Ремонт компьютеров в Сургуте' },
      { href: '/chistka-kompyutera', label: 'Чистка компьютера от пыли' },
      { href: '/prices?device=pc', label: 'Цены на ремонт ПК' },
    ],
    'chistka-kompyutera': [
      { href: '/remont-kompyuterov', label: 'Ремонт компьютеров в Сургуте' },
      { href: '/sborka-igrovogo-pk', label: 'Сборка и апгрейд игрового ПК' },
      { href: '/prices?device=pc', label: 'Цены на ремонт ПК' },
    ],
    'sborka-igrovogo-pk': [
      { href: '/remont-kompyuterov', label: 'Ремонт компьютеров в Сургуте' },
      { href: '/chistka-kompyutera', label: 'Чистка компьютера от пыли' },
      { href: '/prices?device=pc', label: 'Цены на ремонт ПК' },
    ],
    'vyezd-mastera': [
      { href: '/dopolnitelnye-uslugi', label: 'Дополнительные услуги' },
      { href: '/contacts', label: 'Контакты и передача техники' },
      { href: '/prices?device=additional', label: 'Цены на доп. услуги' },
    ],
  }

  const termsByDevice: Record<string, string[]> = {
    notebook: ['ноутбук', 'vivobook', 'thinkpad', 'asus tuf', 'macbook'],
    macbook: ['macbook'],
    pc: ['системный блок', 'компьютер', 'gigabyte', 'материнская плата', 'пк'],
    monoblock: ['моноблок'],
    smartphone: ['смартфон', 'samsung', 'xiaomi', 'redmi', 'honor', 'huawei'],
    tablet: ['планшет', 'galaxy tab', 'matepad'],
    iphone: ['iphone'],
    ipad: ['ipad'],
    imac: ['imac'],
  }
  const terms = termsByDevice[deviceId.value] || []
  const matchingCases = cases.value
    .filter((item) => {
      const haystack = `${item.title} ${item.device} ${item.tags.join(' ')}`.toLocaleLowerCase('ru-RU')
      return terms.some((term) => haystack.includes(term))
    })
    .slice(0, 2)
    .map((item) => ({
      href: `/cases/${item.slug}`,
      label: `Кейс: ${item.title}`,
    }))

  return [...(map[slug] || []), ...matchingCases]
})

const seoScope = computed(() => {
  const map: Record<string, { title: string; lead: string; brands: string[]; works: string[] }> = {
    'remont-smartfonov': {
      title: 'Какие телефоны и смартфоны ремонтируем в Сургуте',
      lead: 'Выполняем модульный и компонентный ремонт сотовых телефонов на Android: от замены разбитого стекла и дисплея до восстановления материнской платы после влаги.',
      brands: ['Samsung Galaxy (S, A, M, Z)', 'Xiaomi / Redmi / Poco', 'Honor и Huawei', 'Realme, Oppo, Vivo, OnePlus', 'Google Pixel, Nothing, Infinix, Tecno'],
      works: ['Замена дисплейного модуля и тачскрина', 'Замена аккумулятора и контроллера питания', 'Замена разъёма зарядки USB Type-C', 'Чистка динамиков, микрофона, замена камер', 'Ультразвуковая чистка и восстановление после воды'],
    },
    'remont-iphone': {
      title: 'Какие модели iPhone ремонтируем',
      lead: 'Работаем со всеми актуальными линейками Apple iPhone. Перед ремонтом согласуем качество запчасти (оригинал / сервис-оригинал / копия) и точную стоимость.',
      brands: ['iPhone 16 / 16 Plus / 16 Pro / 16 Pro Max', 'iPhone 15 / 15 Plus / 15 Pro / 15 Pro Max', 'iPhone 14 / 14 Plus / 14 Pro / 14 Pro Max', 'iPhone 13 / mini / Pro / Pro Max', 'iPhone 11, 12, XR, XS, X и SE'],
      works: ['Замена дисплея с переносом True Tone', 'Замена аккумулятора без ошибок по согласованию', 'Замена заднего стекла и корпуса', 'Ремонт Face ID, шлейфов, камер и аудиокодека', 'Замена разъёма Lightning / USB-C, восстановление после влаги'],
    },
    'remont-planshetov': {
      title: 'Ремонт планшетов любых брендов в Сургуте',
      lead: 'Восстанавливаем планшеты для учёбы, работы и дома: меняем разбитые экраны, сенсорные стёкла, изношенные батареи и расшатанные разъёмы питания.',
      brands: ['Samsung Galaxy Tab (A, S, Lite)', 'Huawei MatePad и MediaPad', 'Xiaomi Pad и Redmi Pad', 'Lenovo Tab, Yoga, IdeaPad', 'Honor Pad, Realme Pad, DEXP и другие'],
      works: ['Замена дисплейного модуля и тачскрина (сенсора)', 'Замена аккумулятора и разъёма зарядки Type-C / micro-USB', 'Восстановление цепей питания на плате', 'Перепрошивка, сброс и восстановление ПО', 'Восстановление после падений и попадания жидкости'],
    },
    'remont-ipad': {
      title: 'Какие модели iPad обслуживаем',
      lead: 'Ремонтируем планшеты Apple любых поколений, включая модели на процессорах M1–M4. Аккуратно разбираем склеенные дисплеи и сохраняем геометрию корпуса.',
      brands: ['iPad (6–10 поколение и более ранние)', 'iPad Air (3, 4, 5, M2 / M3)', 'iPad Pro 11″ и 12.9″ / 13″ (включая M1–M4)', 'iPad mini (5, 6, 7 поколение)'],
      works: ['Замена стекла (тачскрина) или дисплейного модуля в сборе', 'Замена аккумулятора при быстром разряде или вздутии', 'Замена порта зарядки USB-C и Lightning', 'Пайка контроллера питания и цепей зарядки', 'Восстановление после воды и ударов'],
    },
    'remont-noutbukov': {
      title: 'Какие ноутбуки ремонтируем в Сургуте',
      lead: 'От простых модульных замен до сложного компонентного ремонта материнских плат под микроскопом.',
      brands: ['ASUS, ROG, TUF, VivoBook, ZenBook', 'Lenovo IdeaPad, ThinkPad, Legion, Yoga', 'HP Pavilion, Envy, Victus, Omen, ProBook', 'Acer Nitro, Aspire, Swift, Predator', 'MSI, Dell, Huawei MateBook, Apple MacBook Air / Pro'],
      works: ['Чистка системы охлаждения и замена термопасты / жидкого металла', 'Замена матрицы (экрана), шлейфа и петель крышки', 'Замена клавиатуры, тачпада и аккумулятора', 'Пайка цепей питания, видеочипов, разъёмов Type-C и питания', 'Апгрейд SSD, оперативной памяти, восстановление после залития'],
    },
    'remont-kompyuterov': {
      title: 'Ремонт, апгрейд и сборка ПК в Сургуте',
      lead: 'Диагностируем и чиним домашние, офисные и игровые системные блоки. Помогаем с апгрейдом под новые задачи без переплат.',
      brands: ['Игровые и рабочие ПК любой конфигурации', 'Офисные системные блоки и мини-ПК', 'Комплектующие ASUS, MSI, Gigabyte, ASRock', 'Процессоры Intel и AMD, видеокарты NVIDIA и Radeon'],
      works: ['Диагностика при отсутствии изображения или старта', 'Замена блока питания, материнской платы, видеокарты', 'Апгрейд SSD NVMe/SATA и оперативной памяти', 'Чистка от пыли, замена термопасты, настройка охлаждения', 'Сборка ПК из ваших или подобранных комплектующих, установка Windows'],
    },
    'chistka-noutbuka': {
      title: 'Профессиональная чистка ноутбуков от пыли в Сургуте',
      lead: 'Устраняем перегрев, троттлинг и шум кулера на игровых, офисных ноутбуках и MacBook с заменой термоинтерфейса и замером температур под нагрузкой.',
      brands: ['Игровые ноутбуки ASUS ROG/TUF, Lenovo Legion, Acer Nitro, MSI, HP Victus/Omen', 'Офисные и ультрабуки ASUS, Lenovo, HP, Acer, Huawei MateBook, Dell', 'Apple MacBook Air и MacBook Pro (Intel и Apple Silicon)'],
      works: ['Полная разборка и чистка радиаторов и вентиляторов от пыли', 'Замена термопасты (включая фазовый переход и жидкий металл)', 'Замена термопрокладок на цепях питания и видеопамяти', 'Смазка или замена шумного кулера системы охлаждения', 'Стресс-тест и контроль температур до и после обслуживания'],
    },
    'remont-monoblokov': {
      title: 'Какие моноблоки ремонтируем в Сургуте',
      lead: 'Работаем со всеми популярными моноблоками: аккуратно разбираем корпус, ремонтируем системную плату, подсветку, систему охлаждения и меняем комплектующие.',
      brands: ['Lenovo IdeaCentre и ThinkCentre', 'HP All-in-One, Pavilion, ProOne, EliteOne', 'ASUS Zen AiO, Vivo AiO', 'Acer Aspire, MSI Modern/PRO, Dell OptiPlex/Inspiron', 'Apple iMac — на отдельной странице'],
      works: ['Замена матрицы (экрана), ремонт шлейфа и подсветки', 'Замена HDD на быстрый SSD и увеличение оперативной памяти', 'Ремонт блока питания и цепей питания на материнской плате', 'Чистка системы охлаждения, замена термопасты при перегреве', 'Установка Windows, драйверов и восстановление данных'],
    },
    'remont-imac': {
      title: 'Какие модели iMac обслуживаем',
      lead: 'Выполняем аккуратную расклейку и сборку дисплеев, апгрейд и компонентный ремонт настольных компьютеров Apple iMac в Сургуте.',
      brands: ['iMac 21.5″ и 27″ (Slim, Retina 4K / 5K, Intel)', 'iMac 24″ (Apple Silicon M1, M3, M4)', 'iMac Pro 27″'],
      works: ['Замена жёсткого диска / Fusion Drive на быстрый SSD NVMe', 'Чистка от пыли и замена термопасты при перегреве и шуме', 'Замена блока питания и ремонт материнской платы', 'Апгрейд оперативной памяти (на поддерживаемых моделях)', 'Замена дисплейного модуля и установка macOS'],
    },
    'remont-macbook': {
      title: 'Какие модели MacBook ремонтируем',
      lead: 'Обслуживаем все поколения MacBook Air и MacBook Pro — как на Intel, так и на чипах Apple Silicon M1, M2, M3 и M4.',
      brands: ['MacBook Air 13″ и 15″ (Intel, M1, M2, M3, M4)', 'MacBook Pro 13″, 14″, 15″ и 16″ (Intel, M1–M4 Pro / Max)', 'Старые и редкие модели MacBook и MacBook Pro Retina'],
      works: ['Замена дисплейного модуля Retina в сборе и шлейфа матрицы', 'Замена аккумулятора (при вздутии, износе или ошибке «Рекомендуется замена»)', 'Замена клавиатуры, тачпада и топкейса', 'Ремонт и замена разъёмов USB-C / MagSafe, чистка охлаждения', 'Ультразвуковая чистка и компонентный ремонт платы после залития'],
    },
    'remont-materinskoi-platy': {
      title: 'Ремонт материнских плат настольных компьютеров в Сургуте',
      lead: 'Восстанавливаем платы на компонентном уровне: проверяем цепи питания и запуска, паяем дорожки и разъёмы, восстанавливаем сокет и прошиваем BIOS.',
      brands: ['ASUS, MSI, Gigabyte, ASRock, Biostar', 'Процессорные сокеты Intel и AMD, включая LGA и AM4/AM5', 'Серверные и рабочие платы, мини-ПК и сборки на заказ'],
      works: ['Диагностика цепей питания и последовательности запуска', 'Компонентный ремонт и восстановление повреждённых дорожек', 'BGA-ремонт и восстановление процессорного сокета', 'Обновление и восстановление BIOS на программаторе', 'Замена разъёмов питания, USB, SATA и элементов питающих цепей'],
    },
    'chistka-kompyutera': {
      title: 'Обслуживание и чистка системного блока в Сургуте',
      lead: 'Убираем пыль из радиаторов, кулеров и корпуса, обновляем термопасту и проверяем температуры и частоты под нагрузкой после обслуживания.',
      brands: ['Игровые ПК с воздушным и жидкостным охлаждением', 'Офисные и домашние системные блоки, мини-ПК', 'Процессоры Intel и AMD, видеокарты NVIDIA и Radeon'],
      works: ['Полная чистка радиаторов, вентиляторов и фильтров от пыли', 'Замена термопасты и термопрокладок по состоянию узлов', 'Проверка помпы, контура и радиаторов жидкостного охлаждения', 'Стресс-тест CPU/GPU/памяти и контроль температур', 'Проверка SMART и состояния накопителей'],
    },
    'sborka-igrovogo-pk': {
      title: 'Сборка и апгрейд компьютера под ваши задачи в Сургуте',
      lead: 'Подбираем совместимые комплектующие или обновляем существующий ПК: видеокарта, процессор, память, SSD, блок питания и охлаждение.',
      brands: ['Игровые платформы Intel и AMD, видеокарты NVIDIA GeForce и AMD Radeon', 'Материнские платы ASUS, MSI, Gigabyte, ASRock', 'Накопители NVMe/SATA SSD и оперативная память DDR4/DDR5'],
      works: ['Подбор конфигурации под бюджет, игры или рабочие задачи', 'Сборка игрового ПК, включая водяное охлаждение', 'Замена видеокарты, процессора, блока питания и системы охлаждения', 'Установка SSD NVMe/SATA и оперативной памяти, перенос данных', 'Настройка BIOS, Windows, драйверов и проверка стабильности'],
    },
    'vyezd-mastera': {
      title: 'Компьютерная помощь и выезд мастера по Сургуту',
      lead: 'Приедем для диагностики и настройки на месте или заберём технику в мастерскую. Время приезда и стоимость выезда согласуем до начала работ.',
      brands: ['Домашние и офисные компьютеры, ноутбуки и моноблоки', 'Смартфоны, планшеты и периферия', 'Сети Wi-Fi, роутеры, принтеры и сканеры'],
      works: ['Выезд мастера по Сургуту для диагностики на месте', 'Настройка Wi-Fi сети, роутера, принтера или сканера', 'Установка и настройка ПО, перенос данных', 'Забор и доставка техники по согласованию', 'Оформление приёмки и фиксация состояния устройства'],
    },
  }
  return map[slug] || null
})
</script>

<template>
  <main v-if="service" class="page">
    <div class="hero">
      <div class="wrap">
        <Breadcrumbs class="hero-crumbs" :items="crumbItems" />
        <div class="hero-inner">
          <div class="hero-text">
            <p class="ol">{{ eyebrow }}</p>
            <h1>{{ service.h1 }}</h1>
            <p class="hero-desc">{{ service.hero_description || service.short_description }}</p>
            <ul class="hero-meta">
              <li>
                <span class="meta-icon" aria-hidden="true" v-html="iconSvg('diag')" />
                <strong>Диагностика 0 ₽ при ремонте</strong>
              </li>
              <li>
                <span class="meta-icon" aria-hidden="true" v-html="iconSvg('price')" />
                <strong>Согласование стоимости до начала работ</strong>
              </li>
              <li>
                <span class="meta-icon" aria-hidden="true" v-html="iconSvg('warranty')" />
                <strong>Гарантия {{ service.warranty }}</strong>
              </li>
            </ul>
            <div v-if="showRepairHelp" class="repair-help">
              <p>Напишите модель и что случилось. Подскажем, с чего начать и как передать технику в Сургуте.</p>
              <div class="repair-actions">
                <a v-if="contacts.telegram" class="btn-fill" :href="contacts.telegram" target="_blank" rel="noopener nofollow" @click="trackHeroContact('telegram')">Написать в Telegram</a>
                <a v-else class="btn-fill" href="#order">Оставить заявку</a>
                <a v-if="contacts.phone_href" class="btn-outline" :href="contacts.phone_href" @click="trackHeroContact('phone')">Позвонить</a>
              </div>
              <NuxtLink to="/contacts">Как передать технику или заказать забор</NuxtLink>
            </div>
          </div>
          <figure :class="['hero-shot', { 'hero-shot--ipad': slug === 'remont-ipad' }]">
            <img :src="heroShot" :alt="service.h1" width="560" height="360" />
          </figure>
        </div>
      </div>
    </div>

    <ServiceProblems v-if="showRepairHelp" :device="deviceId" />
    <section class="catalog-wrap">
      <div class="wrap catalog-grid">
        <CatalogPrices :items="pagePrices" layout="service" :initial-chip="deviceId" />
        <aside class="side">
          <div class="side-card">
            <p class="side-title">Не уверены в причине неисправности?</p>
            <p class="side-text">Оставьте заявку — проведём диагностику, подскажем, в чём проблема, и рассчитаем стоимость.</p>
            <a class="btn-fill" href="#order">Оставить заявку</a>
            <a class="btn-outline" :href="messengerHref" :target="messengerHref.startsWith('http') ? '_blank' : undefined" rel="nofollow">Написать в мессенджер</a>
          </div>
          <figure class="side-photo">
            <img src="/images/media/diagnostics-measurement.png" alt="Мастер проверяет плату ноутбука измерительным прибором" width="400" height="240" loading="lazy" decoding="async" />
            <figcaption>
              <strong>Диагностика</strong>
              Проверяем устройство и определяем причину неисправности.
            </figcaption>
          </figure>
        </aside>
      </div>
    </section>

    <QuizCalculator :catalog-prices="priceItems" :preset-device="slug" />
    <section v-if="slug === 'remont-noutbukov'" class="brand-note">
      <div class="wrap">
        <p class="ol">MacBook</p>
        <h2>Нужен ремонт MacBook?</h2>
        <p>MacBook Air и Pro, Intel и Apple Silicon (M1–M4): аккумулятор, клавиатура, дисплей, USB-C, плата — на отдельной странице.</p>
        <NuxtLink to="/remont-macbook" class="brand-note-cta">Перейти к ремонту MacBook</NuxtLink>
      </div>
    </section>
    <section v-if="slug === 'remont-smartfonov'" class="brand-note">
      <div class="wrap">
        <p class="ol">iPhone</p>
        <h2>Нужен ремонт iPhone?</h2>
        <p>Для Apple iPhone — отдельная страница: экран, аккумулятор, камера, Face ID, разъём зарядки.</p>
        <NuxtLink to="/remont-iphone" class="brand-note-cta">Перейти к ремонту iPhone</NuxtLink>
      </div>
    </section>
    <section v-if="slug === 'remont-planshetov'" class="brand-note">
      <div class="wrap">
        <p class="ol">iPad</p>
        <h2>Нужен ремонт iPad?</h2>
        <p>iPad, mini, Air и Pro — отдельная страница с ценами по линейкам.</p>
        <NuxtLink to="/remont-ipad" class="brand-note-cta">Перейти к ремонту iPad</NuxtLink>
      </div>
    </section>
    <section v-if="slug === 'remont-monoblokov'" class="brand-note">
      <div class="wrap">
        <p class="ol">iMac</p>
        <h2>Ремонт iMac</h2>
        <p>Для Apple iMac — отдельная страница: дисплей, накопитель, плата, охлаждение.</p>
        <NuxtLink to="/remont-imac" class="brand-note-cta">Перейти к ремонту iMac</NuxtLink>
      </div>
    </section>
    <ServiceProblems v-if="!showRepairHelp" :device="deviceId" />
    <section v-if="seoScope" class="seo-scope">
      <div class="wrap">
        <h2>{{ seoScope.title }}</h2>
        <p class="seo-scope-lead">{{ seoScope.lead }}</p>
        <div class="seo-scope-grid">
          <div class="seo-scope-card">
            <h3>Бренды и модели</h3>
            <ul>
              <li v-for="b in seoScope.brands" :key="b">{{ b }}</li>
            </ul>
          </div>
          <div class="seo-scope-card">
            <h3>Популярные работы</h3>
            <ul>
              <li v-for="w in seoScope.works" :key="w">{{ w }}</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
    <section v-if="related.length" class="related">
      <div class="wrap">
        <h2>Смотрите также</h2>
        <ul>
          <li v-for="item in related" :key="item.href">
            <NuxtLink :to="item.href">{{ item.label }} →</NuxtLink>
          </li>
        </ul>
      </div>
    </section>
    <PageBlocks
      :blocks="defaultBlocks"
      :h1="service.h1"
      :services="content.services"
      :prices="content.prices"
      :faq="serviceFaq"
      :service-slug="service.slug"
      :catalog-prices="pagePrices"
    />
  </main>
</template>

<style scoped>
.page { padding-top: var(--header-h); background: #fff; }
.hero { padding: 18px 0 12px; }
.repair-help { margin-top: 20px; font-size: 15px; line-height: 1.5; max-width: 52ch; }
.repair-help > a { text-decoration: underline; text-underline-offset: 3px; font-size: 14px; }
.repair-actions { display: flex; flex-wrap: wrap; gap: 10px; margin: 12px 0; }
.repair-actions a { min-height: 44px; }
@media (max-width: 560px) {
  .repair-actions a { flex: 1 1 auto; padding-inline: 12px; }
}
.hero-inner {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 40px;
  align-items: center;
}
.ol {
  color: var(--brand);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 8px;
  font-size: 12px;
}
h1 { font-size: clamp(32px, 4.5vw, 46px); margin-bottom: 14px; line-height: 1.12; letter-spacing: -0.04em; }
.hero-desc { font-size: 16px; line-height: 1.65; color: #555; max-width: 560px; margin-bottom: 22px; }
.hero-meta {
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 18px;
}
.hero-meta li { display: flex; gap: 8px; align-items: flex-start; }
.meta-icon { color: var(--brand); width: 22px; height: 22px; display: grid; place-items: center; flex-shrink: 0; }
.meta-icon :deep(svg) { width: 20px; height: 20px; }
.hero-meta strong { font-size: 13px; line-height: 1.35; font-weight: 700; }
.hero-shot { margin: 0; overflow: hidden; border-radius: 24px; }
.hero-shot img { display: block; width: 100%; height: 300px; object-fit: cover; object-position: center; border-radius: 24px; }
.hero-shot--ipad img { transform: scale(1.32); transform-origin: 68% 58%; }
.catalog-wrap { padding: 8px 0 12px; }
.catalog-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) 320px;
  gap: 24px;
  align-items: start;
}
.side-card {
  padding: 22px 20px;
  border-radius: 20px;
  background: #f6f6f6;
  margin-bottom: 14px;
}
.side-title { font-size: 20px; font-weight: 800; line-height: 1.25; margin-bottom: 8px; }
.side-text { font-size: 14px; line-height: 1.5; color: #666; margin-bottom: 16px; }
.side-card .btn-fill,
.side-card .btn-outline { width: 100%; margin-bottom: 8px; }
.side-photo { margin: 0; }
.side-photo img { width: 100%; height: 160px; object-fit: cover; border-radius: 16px; }
.side-photo figcaption { padding: 10px 4px 0; font-size: 13px; color: #666; line-height: 1.4; }
.side-photo strong { display: block; color: #111; margin-bottom: 2px; }
.brand-note { padding: 28px 0; background: #fff; }
.brand-note .ol { margin-bottom: 6px; }
.brand-note h2 { font-size: 22px; margin-bottom: 8px; }
.brand-note p { color: var(--dim); max-width: 560px; line-height: 1.55; margin-bottom: 14px; }
.brand-note-cta {
  display: inline-flex;
  align-items: center;
  border: 0;
  background: none;
  color: var(--brand);
  font-weight: 700;
  font-size: 15px;
  font-family: inherit;
  cursor: pointer;
  padding: 0;
  text-decoration: none;
}
.brand-note-cta:hover { opacity: 0.8; }
.related { padding: 8px 0 28px; background: #fff; }
.seo-scope { padding: 28px 0 20px; background: #fff; }
.seo-scope h2 { font-size: 24px; margin-bottom: 10px; }
.seo-scope-lead { color: #555; max-width: 680px; line-height: 1.6; margin-bottom: 18px; }
.seo-scope-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.seo-scope-card {
  padding: 20px 22px;
  border-radius: 18px;
  background: #f7f7f5;
  border: 1px solid #eee;
}
.seo-scope-card h3 { font-size: 16px; font-weight: 800; margin-bottom: 10px; }
.seo-scope-card ul { list-style: none; display: grid; gap: 6px; }
.seo-scope-card li {
  position: relative;
  padding-left: 16px;
  font-size: 14px;
  color: #444;
  line-height: 1.45;
}
.seo-scope-card li::before {
  content: '';
  position: absolute;
  left: 0;
  top: 8px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--brand);
}
.related h2 { font-size: 18px; margin-bottom: 10px; }
.related ul { display: flex; flex-wrap: wrap; gap: 10px 16px; list-style: none; }
.related a { font-weight: 700; color: var(--brand); }
@media (max-width: 980px) {
  .hero-inner, .catalog-grid, .seo-scope-grid { grid-template-columns: 1fr; }
  .hero-shot img { height: 200px; object-position: center; }
}
@media (max-width: 560px) {
  .hero-meta { grid-template-columns: 1fr; }
}
</style>
