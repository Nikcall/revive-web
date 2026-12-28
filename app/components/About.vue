<script setup lang="ts">
type ApproachItem = { title: string; text: string }
type DevicePart = { label: string; href: string }
type DeviceItem = { title: string; text: string; href?: string; parts?: DevicePart[]; image?: string }

const DEFAULT_INTRO = [
  'Ремонтируем компьютеры, ноутбуки, смартфоны, планшеты и технику Apple в Сургуте.',
  'Хороший ремонт начинается не с замены детали, а с понимания причины неисправности. Сначала проводим диагностику, затем объясняем результат и согласовываем стоимость.',
]

const DEFAULT_APPROACH: ApproachItem[] = [
  { title: 'Аккуратная разборка', text: 'Работаем бережно с корпусом, крепежом, шлейфами и внутренними компонентами.' },
  { title: 'Профессиональное оборудование', text: 'Используем инструменты для измерений, пайки и безопасного обслуживания техники.' },
  { title: 'Проверка после ремонта', text: 'Перед выдачей проверяем основные функции устройства и стабильность его работы.' },
  { title: 'Объяснение результата', text: 'Рассказываем, что было неисправно, что сделали и как избежать повторной поломки.' },
]

const LEGACY_APPROACH_TITLES = [
  'Диагностика вместо догадок',
  'Понятная стоимость',
  'Аккуратная работа',
  'Контроль процесса',
]

const DEFAULT_DEVICES: DeviceItem[] = [
  {
    title: 'Смартфоны и iPhone',
    parts: [
      { label: 'Смартфоны', href: '/remont-smartfonov' },
      { label: 'iPhone', href: '/remont-iphone' },
    ],
    text: 'Дисплеи, аккумуляторы, питание, залитие',
    image: '/images/media/device-phone-v2.webp',
  },
  {
    title: 'Планшеты и iPad',
    parts: [
      { label: 'Планшеты', href: '/remont-planshetov' },
      { label: 'iPad', href: '/remont-ipad' },
    ],
    text: 'Модули, аккумуляторы, разъёмы',
    image: '/images/media/device-tablet-v2.webp',
  },
  {
    title: 'Ноутбуки и MacBook',
    href: '/remont-noutbukov',
    text: 'Платы, охлаждение, дисплеи, клавиатуры',
    image: '/images/media/device-laptop-v2.webp',
  },
  {
    title: 'Компьютеры и моноблоки',
    parts: [
      { label: 'Компьютеры', href: '/remont-kompyuterov' },
      { label: 'моноблоки', href: '/remont-monoblokov' },
    ],
    text: 'Ремонт, обслуживание, апгрейд',
    image: '/images/media/device-pc-tower-v2.webp',
  },
]

const DEVICE_IMAGES = [
  '/images/media/device-phone-v2.webp',
  '/images/media/device-tablet-v2.webp',
  '/images/media/device-laptop-v2.webp',
  '/images/media/device-pc-tower-v2.webp',
]

const props = withDefaults(defineProps<{
  eyebrow?: string
  title?: string
  html?: string
  finale?: string
  intro?: string[]
  approachTitle?: string
  approach?: ApproachItem[]
  devicesTitle?: string
  devices?: DeviceItem[]
  devicesNote?: string
  taskTitle?: string
  task?: string
  images?: string[]
}>(), {
  eyebrow: 'О мастерской',
  title: 'Ремонтируем технику и объясняем всё по делу',
  html: '',
  finale: 'Диагностика, аккуратный ремонт и понятный процесс от приёма техники до её выдачи.',
  approachTitle: 'Как работаем с техникой',
  devicesTitle: 'Что мы ремонтируем',
  devicesNote: '',
  taskTitle: 'Наша задача',
  task: 'Сделать ремонт понятным. Без неожиданных работ, скрытых доплат и замены деталей без необходимости.',
})

const intro = computed(() => {
  const fromProp = (props.intro || []).filter(Boolean)
  if (fromProp.length >= 2) return fromProp.slice(0, 2)
  return DEFAULT_INTRO
})
const approach = computed(() => {
  const provided = props.approach?.length ? props.approach : []
  const isLegacyCopy = provided.length === LEGACY_APPROACH_TITLES.length
    && provided.every((item, index) => item.title === LEGACY_APPROACH_TITLES[index])
  return provided.length && !isLegacyCopy ? provided : DEFAULT_APPROACH
})
const approachHeading = computed(() => (
  !props.approachTitle || props.approachTitle === 'Наш подход'
    ? 'Как работаем с техникой'
    : props.approachTitle
))
const devices = computed(() => {
  const list = props.devices?.length ? props.devices : DEFAULT_DEVICES
  return list.map((item, i) => ({ ...item, image: item.image || DEVICE_IMAGES[i] }))
})
const photos = computed(() => (props.images || []).slice(0, 3))
const photoAlts = [
  'Разобранный ноутбук на столе мастерской REVIVE',
  'Проверка платы щупами мультиметра',
  'Плата под микроскопом на рабочем столе',
]
</script>

<template>
  <section class="about" id="about">
    <div class="inner">
      <div class="about-process">
        <div class="about-copy">
          <p class="eyebrow">{{ eyebrow || 'О мастерской' }}</p>
          <h2>{{ title || 'Ремонтируем технику и объясняем всё по делу' }}</h2>
          <p class="lead"><BrandText :text="intro[0] || ''" /></p>
          <p v-if="intro[1]">{{ intro[1] }}</p>
        </div>
        <div v-if="photos.length" class="about-gallery">
          <img
            v-for="(src, i) in photos"
            :key="src"
            :class="{ 'main-photo': i === 0 }"
            :src="src"
            :alt="photoAlts[i] || 'Мастерская REVIVE в Сургуте'"
            :width="2048"
            :height="1536"
            loading="lazy"
          />
        </div>
      </div>

      <section class="approach">
        <p class="section-label">{{ approachHeading }}</p>
        <ol>
          <li v-for="(item, i) in approach" :key="item.title">
            <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
            <span>
              <strong>{{ item.title }}</strong>
              <span>{{ item.text }}</span>
            </span>
          </li>
        </ol>
      </section>

      <section class="cats">
        <p class="section-label">{{ devicesTitle || 'Что мы ремонтируем' }}</p>
        <ul>
          <li v-for="(item, index) in devices" :key="item.title" :class="`device-card--${index + 1}`">
            <p>
              <strong v-if="item.parts?.length">
                <template v-for="(part, i) in item.parts" :key="part.href">
                  <NuxtLink :to="part.href">{{ part.label }}</NuxtLink>
                  <template v-if="i < (item.parts?.length || 0) - 1"> и </template>
                </template>
              </strong>
              <strong v-else-if="item.href">
                <NuxtLink :to="item.href">{{ item.title }}</NuxtLink>
              </strong>
              <strong v-else>{{ item.title }}</strong>
              <span>{{ item.text }}</span>
            </p>
            <span v-if="item.image" class="device-media" aria-hidden="true">
              <img :src="item.image" alt="" width="480" height="280" loading="lazy" />
            </span>
          </li>
        </ul>
      </section>

      <section class="task">
        <p class="section-label">{{ taskTitle || 'Наша задача' }}</p>
        <p class="task-lead">Сделать ремонт понятным.</p>
        <p class="task-text">{{ task.replace(/^Сделать ремонт понятным для клиента:\s*/i, '').replace(/^Сделать ремонт понятным\.\s*/i, '') }}</p>
        <p class="finale"><BrandText :text="finale" tone="light" /></p>
      </section>
    </div>
  </section>
</template>

<style scoped>
.about { background: #fff; }
.inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 72px 24px 96px;
}
.about-process {
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(280px, 0.92fr);
  gap: 72px;
  align-items: start;
}
.eyebrow {
  margin: 0 0 16px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--brand);
}
h2 {
  max-width: 520px;
  margin: 0 0 28px;
  font-size: clamp(36px, 4vw, 52px);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.035em;
}
.lead {
  max-width: 650px;
  margin: 0;
  font-size: 18px;
  line-height: 1.55;
  color: #222;
}
.about-copy > p:not(.eyebrow):not(.lead) {
  max-width: 650px;
  margin-top: 20px;
  font-size: 17px;
  line-height: 1.65;
  color: #444;
}
.about-gallery {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.about-gallery img {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 14px;
}
.about-gallery .main-photo {
  grid-column: 1 / -1;
}
.section-label {
  margin: 0 0 28px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #111;
}
.approach { margin-top: 88px; }
.approach ol {
  list-style: none;
  margin: 0;
  padding: 0;
  border-top: 1px solid #e8e8e8;
}
.approach li {
  display: grid;
  grid-template-columns: 64px minmax(0, 1fr);
  gap: 20px;
  align-items: start;
  padding: 22px 0;
  border-bottom: 1px solid #e8e8e8;
}
.num {
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--brand);
  padding-top: 2px;
}
.approach strong {
  display: block;
  margin-bottom: 6px;
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
}
.approach li span span {
  display: block;
  max-width: 560px;
  font-size: 16px;
  line-height: 1.5;
  color: #555;
}
.cats { margin-top: 88px; }
.cats ul {
  list-style: none;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}
.cats li {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(120px, 0.9fr);
  align-items: stretch;
  overflow: hidden;
  min-height: 168px;
  border-radius: 20px;
  background: #f4f4f2;
}
.cats p {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  gap: 8px;
  padding: 22px 8px 20px 22px;
  min-width: 0;
}
.cats strong {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.2;
}
.cats strong a { color: inherit; }
.cats strong a:hover { color: var(--brand); }
.cats p span {
  font-size: 14px;
  line-height: 1.4;
  color: #666;
}
.device-media {
  display: flex;
  align-items: flex-end;
  justify-content: center;
  width: 100%;
  height: 168px;
  overflow: hidden;
  padding: 10px 8px 0;
}
.cats .device-media img {
  display: block;
  width: auto;
  height: 146px;
  max-width: 100%;
  object-fit: contain;
  object-position: center bottom;
}
.task {
  margin-top: 88px;
  padding: 48px 48px 44px;
  border-radius: 24px;
  background: #111;
  color: #fff;
}
.task .section-label {
  margin-bottom: 22px;
  color: var(--brand);
}
.task-lead {
  margin: 0 0 16px;
  max-width: 16ch;
  font-size: clamp(32px, 4vw, 48px);
  font-weight: 800;
  line-height: 1.05;
  letter-spacing: -0.04em;
}
.task-text {
  margin: 0;
  max-width: 34em;
  font-size: 18px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.72);
}
.finale {
  margin: 28px 0 0;
  max-width: 22em;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: #fff;
}
@media (max-width: 800px) {
  .inner { padding: 56px 16px 72px; }
  .about-process { grid-template-columns: 1fr; gap: 36px; }
  h2 { max-width: none; }
  .approach,
  .cats,
  .task { margin-top: 64px; }
  .cats ul { grid-template-columns: 1fr; }
  .task { padding: 32px 24px; }
  .finale { font-size: 22px; }
}
@media (max-width: 520px) {
  .cats li {
    grid-template-columns: minmax(0, 1fr) 132px;
    min-height: 150px;
    border-radius: 18px;
  }
  .cats p { padding: 18px 4px 18px 18px; }
  .cats strong { font-size: 17px; }
  .cats p span { font-size: 13px; }
  .device-media {
    height: 150px;
    padding: 8px 6px 0;
  }
  .cats .device-media img { height: 132px; }
}
</style>
