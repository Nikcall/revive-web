<script setup lang="ts">
import type { CmsHomepage } from '~/types/cms'
import { iconSvg } from '~/config/icons'
import { REPAIR_PROCESS_STEPS } from '~/config/repair-process'
import { clientStageId, clientStageLabel } from '~/config/track-status'

const props = defineProps<{
  home: CmsHomepage
  h1: string
}>()

const { reachGoal } = useAnalytics()
const { settings: heroCms } = await useSiteSettings()
const { order: lastOrder, load: loadLastOrder } = useLastOrder()
onMounted(() => loadLastOrder())

const primaryHref = computed(() => heroCms.value.hero_button_url || props.home.cta_primary_href || '#services')
const primaryText = computed(() => {
  const text = heroCms.value.hero_button_text || props.home.cta_primary_text || 'Узнать стоимость'
  return text === 'Узнать стоимость ремонта' ? 'Узнать стоимость' : text
})
const tagline = computed(() => heroCms.value.hero_subtitle || props.home.tagline || 'Найдём причину неисправности, согласуем стоимость и только после этого приступим к ремонту.')
const defaultHero = '/images/media/hero-workshop-dark'
const usesDefaultHero = computed(() => !heroCms.value.hero_image)
const heroPhoto = computed(() => heroCms.value.hero_image || `${defaultHero}-960.webp`)
const heroSrcset = `${defaultHero}-640.webp 640w, ${defaultHero}-960.webp 960w, ${defaultHero}-1280.webp 1280w, ${defaultHero}.webp 1672w`
const heroAvifSrcset = `${defaultHero}-640.avif 640w, ${defaultHero}-960.avif 960w, ${defaultHero}-1280.avif 1280w`
// The hero spans the complete 1200px content area on desktop. Giving the
// browser its actual rendered width prevents a 640px source being enlarged.
const heroSizes = '(max-width: 768px) 100vw, 1200px'
const secondaryHref = computed(() => props.home.cta_secondary_href || '#order')
const secondaryText = computed(() => props.home.cta_secondary_text || 'Оставить заявку')

useHead(() => ({
  link: [
    {
      key: 'home-hero-image',
      rel: 'preload',
      as: 'image',
      href: heroPhoto.value,
      fetchpriority: 'high',
      ...(usesDefaultHero.value
        ? { imagesrcset: heroSrcset, imagesizes: heroSizes }
        : {}),
    },
  ],
}))

const proofs = [
  { icon: 'shield', text: 'Работы — только после согласования' },
  { icon: 'file', text: 'Документы по заказу' },
  { icon: 'clock', text: 'Статус ремонта онлайн' },
]

const processSteps = REPAIR_PROCESS_STEPS.map((label, i) => ({
  n: String(i + 1).padStart(2, '0'),
  label,
}))

const overlaySteps = [
  { id: 'diag', label: 'Диагностика' },
  { id: 'agree', label: 'Согласование' },
  { id: 'repair', label: 'Ремонт' },
  { id: 'done', label: 'Выдача' },
] as const

const overlayIndex = computed(() => {
  if (!lastOrder.value?.status) return 0
  const id = clientStageId(lastOrder.value.status)
  const index = overlaySteps.findIndex((step) => step.id === id)
  return index < 0 ? 0 : index
})

const statusUpdated = computed(() => {
  const raw = lastOrder.value?.updatedAt
  if (!raw) return ''
  const date = new Date(raw)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
})

const deviceCards = [
  {
    id: 'smartphone',
    title: 'Смартфоны',
    text: 'iPhone · Samsung · Xiaomi и другие',
    image: '/images/media/thumbs/phone-400.webp',
    srcset: '/images/media/thumbs/phone-200.webp 200w, /images/media/thumbs/phone-400.webp 400w',
    sizes: '(max-width: 760px) 47vw, (max-width: 1100px) 24vw, 12vw',
    width: 400,
    height: 225,
  },
  {
    id: 'notebook',
    title: 'Ноутбуки',
    text: 'ASUS · Acer · Lenovo · MSI и другие',
    image: '/images/media/thumbs/laptop-560.webp',
    srcset: '/images/media/thumbs/laptop-280.webp 280w, /images/media/thumbs/laptop-560.webp 560w',
    sizes: '(max-width: 760px) 57vw, (max-width: 1100px) 31vw, 16vw',
    width: 560,
    height: 315,
  },
  {
    id: 'tablet',
    title: 'Планшеты',
    text: 'iPad · Samsung · Huawei · другие',
    image: '/images/media/thumbs/tablet-400.webp',
    srcset: '/images/media/thumbs/tablet-200.webp 200w, /images/media/thumbs/tablet-400.webp 400w',
    sizes: '(max-width: 760px) 52vw, (max-width: 1100px) 27vw, 13vw',
    width: 400,
    height: 225,
  },
  {
    id: 'pc',
    title: 'Компьютеры',
    text: 'Системные блоки · Моноблоки',
    image: '/images/media/thumbs/pc-520.webp',
    srcset: '/images/media/thumbs/pc-260.webp 260w, /images/media/thumbs/pc-520.webp 520w',
    sizes: '(max-width: 760px) 68vw, (max-width: 1100px) 42vw, 22vw',
    width: 520,
    height: 293,
  },
]

function openDevice(id: string) {
  reachGoal('hero_device_click', { device: id })
  window.dispatchEvent(new CustomEvent('quiz:configure', { detail: { device: id } }))
  nextTick(() => {
    document.getElementById('services')?.scrollIntoView({ behavior: 'smooth' })
  })
}
</script>

<template>
  <section class="hero-wrap">
    <div class="hero">
      <div class="hero-left">
        <p class="chip">
          <span>{{ home.hero_chip_label }}</span>
          <span class="chip-sep">·</span>
          <span>{{ home.hero_chip_city }}</span>
        </p>
        <h1 class="headline">Ремонт компьютеров,<br>ноутбуков и смартфонов</h1>
        <p class="tagline">{{ tagline }}</p>
        <div class="actions">
          <a class="btn-fill" :href="primaryHref" @click="reachGoal('hero_cta_click', { target: primaryHref })">
            {{ primaryText }}
            <span class="btn-arrow" aria-hidden="true">→</span>
          </a>
          <a class="btn-outline" :href="secondaryHref" @click="reachGoal('hero_order_click')">
            {{ secondaryText }}
          </a>
        </div>
        <ul class="strip">
          <li v-for="item in proofs" :key="item.text">
            <span class="proof-icon" aria-hidden="true" v-html="iconSvg(item.icon)" />
            <span>{{ item.text }}</span>
          </li>
        </ul>
      </div>

      <div class="hero-right">
        <picture v-if="usesDefaultHero">
          <source media="(max-width: 768px)" type="image/avif" :srcset="heroAvifSrcset" :sizes="heroSizes" />
          <source type="image/webp" :srcset="heroSrcset" :sizes="heroSizes" />
          <img
            class="shot"
            :src="heroPhoto"
            :srcset="heroSrcset"
            :sizes="heroSizes"
            alt="Мастерская REVIVE по ремонту техники в Сургуте"
            width="1280"
            height="720"
            loading="eager"
            fetchpriority="high"
            decoding="async"
          />
        </picture>
        <img
          v-else
          class="shot"
          :src="heroPhoto"
          alt="Мастерская REVIVE по ремонту техники в Сургуте"
          width="1400"
          height="900"
          loading="eager"
          fetchpriority="high"
          decoding="async"
        />
        <NuxtLink class="status-card" to="/track" @click="reachGoal('hero_track_click')">
          <p class="status-id">
            <template v-if="lastOrder">Заказ №{{ lastOrder.number }}</template>
            <template v-else>Статус ремонта</template>
            <span aria-hidden="true">→</span>
          </p>
          <ol class="status-steps">
            <li
              v-for="(step, i) in overlaySteps"
              :key="step.id"
              :class="{ done: overlayIndex > i, active: overlayIndex === i }"
            >
              <span class="status-mark" aria-hidden="true" />
              {{ lastOrder && overlayIndex === i && lastOrder.status ? clientStageLabel(lastOrder.status) : step.label }}
            </li>
          </ol>
          <p v-if="lastOrder && statusUpdated" class="status-meta">Статус обновлён {{ statusUpdated }}</p>
          <p v-else class="status-meta">{{ lastOrder ? 'Открыть статус ремонта' : 'Проверить по номеру заказа' }}</p>
        </NuxtLink>
        <p class="brand-line"><span class="brand-dash" aria-hidden="true" />Техника снова в деле</p>
      </div>
    </div>

    <div class="below">
      <div class="process">
        <p class="process-title">Как мы работаем</p>
        <ol class="process-steps">
          <li v-for="step in processSteps" :key="step.label">
            <span class="step-n">{{ step.n }}</span>
            <span class="step-label">{{ step.label }}</span>
          </li>
        </ol>
        <p class="process-end">Понятный процесс<br>ремонта</p>
      </div>

      <div class="devices">
        <button
          v-for="card in deviceCards"
          :key="card.id"
          type="button"
          :class="['device', `device--${card.id}`]"
          :aria-label="`${card.title}. ${card.text}`"
          @click="openDevice(card.id)"
        >
          <span class="device-copy">
            <strong>{{ card.title }}</strong>
            <span>{{ card.text }}</span>
            <span class="device-go" aria-hidden="true">→</span>
          </span>
          <span class="device-shot">
            <img
              :src="card.image"
              :srcset="card.srcset"
              :sizes="card.sizes"
              alt=""
              :width="card.width"
              :height="card.height"
              loading="lazy"
              fetchpriority="low"
              decoding="async"
            />
          </span>
        </button>
      </div>

      <div class="shortcuts">
        <a class="shortcut light" href="/b2b">
          <span class="shortcut-icon" aria-hidden="true" v-html="iconSvg('briefcase')" />
          <span class="shortcut-copy">
            <strong>Для бизнеса</strong>
            <span>Техническая помощь для компаний. Диагностика, ремонт и обслуживание рабочей техники.</span>
          </span>
          <span class="shortcut-more">Узнать больше <span aria-hidden="true">→</span></span>
        </a>
        <a class="shortcut dark" href="#order">
          <span class="shortcut-icon" aria-hidden="true" v-html="iconSvg('headset')" />
          <span class="shortcut-copy">
            <strong>Нужна консультация?</strong>
            <span>Напишите или позвоните — поможем выбрать решение.</span>
          </span>
          <span class="shortcut-go" aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-wrap {
  padding-top: var(--header-h);
  background: #fff;
  overflow-x: clip;
}
.hero,
.below {
  width: min(1408px, calc(100% - 48px));
  margin-inline: auto;
}
.hero {
  position: relative;
  min-height: 620px;
  margin-top: 30px;
  margin-bottom: 32px;
  padding: 0;
  border-radius: 24px;
  overflow: hidden;
  background: #20262b;
}
.hero-left {
  position: relative;
  z-index: 3;
  display: flex;
  flex-direction: column;
  justify-content: center;
  width: 54%;
  min-height: 620px;
  box-sizing: border-box;
  min-width: 0;
  padding: 54px 54px 48px;
}
.chip {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 22px;
  padding: 0;
  background: none;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--brand);
}
.chip-sep { opacity: 0.55; }
.headline {
  margin: 0;
  max-width: none;
  font-size: clamp(48px, 3.45vw, 54px);
  font-weight: 700;
  line-height: 0.99;
  letter-spacing: -0.045em;
  color: #fff;
}
.tagline {
  max-width: 590px;
  margin: 28px 0 0;
  font-size: 18px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.74);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 32px;
}
.actions .btn-fill,
.actions .btn-outline {
  box-sizing: border-box;
  min-height: 56px;
  padding: 0 25px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 600;
}
.actions .btn-fill {
  min-width: 220px;
  box-shadow: none;
}
.actions .btn-fill:hover {
  transform: translateY(-2px);
  box-shadow: none;
}
.actions .btn-fill:hover .btn-arrow {
  transform: translateX(4px);
}
.actions .btn-outline {
  min-width: 190px;
  color: #fff;
  border-color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.08);
  font-weight: 600;
}
.actions .btn-outline:hover {
  transform: translateY(-2px);
  border-color: #fff;
  background: rgba(255, 255, 255, 0.15);
  color: #fff;
}
.btn-arrow {
  display: inline-block;
  font-size: 16px;
  line-height: 1;
  transition: transform 0.2s;
}
.strip {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0;
  width: 100%;
  max-width: 630px;
  margin: 40px 0 0;
  padding: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}
.strip li {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 22px 18px 0 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.3;
  color: rgba(255, 255, 255, 0.9);
  border-right: 0;
}
.strip li + li {
  padding-left: 18px;
  border-left: 1px solid rgba(255, 255, 255, 0.18);
}
.proof-icon {
  width: 34px;
  height: 34px;
  flex: 0 0 34px;
  border-radius: 50%;
  border: 1px solid rgba(253, 81, 25, 0.22);
  color: var(--brand);
  display: grid;
  place-items: center;
}
.proof-icon :deep(svg) {
  width: 18px;
  height: 18px;
}
.hero-right {
  position: absolute;
  z-index: 0;
  inset: 0;
  min-width: 0;
  min-height: 0;
  height: 100%;
  border-radius: 0;
  overflow: hidden;
  background: #181818;
}
.hero-right::before {
  content: '';
  position: absolute;
  z-index: 1;
  inset: 0 auto 0 0;
  width: 68%;
  pointer-events: none;
  background: linear-gradient(90deg, rgba(19, 24, 29, 0.9) 0%, rgba(19, 24, 29, 0.7) 54%, rgba(19, 24, 29, 0) 100%);
}
.shot {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  display: block;
}
.hero-right::after {
  content: '';
  position: absolute;
  z-index: 1;
  inset: 50% 0 0;
  pointer-events: none;
  background: linear-gradient(180deg, transparent, rgba(0, 0, 0, 0.24));
}
.status-card {
  position: absolute;
  left: auto;
  right: 28px;
  top: auto;
  bottom: 28px;
  transform: none;
  z-index: 3;
  width: 260px;
  padding: 20px 20px 18px;
  border-radius: 18px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  background: rgba(255, 255, 255, 0.94);
  backdrop-filter: blur(14px);
  color: #141414;
  box-shadow: 0 14px 40px rgba(0, 0, 0, 0.16);
}
.status-id {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 0 19px;
  font-size: 15px;
  font-weight: 650;
  letter-spacing: 0;
  text-transform: none;
  color: #141414;
}
.status-id span { color: #141414; font-weight: 600; }
.status-steps {
  list-style: none;
  position: relative;
  margin: 0;
  padding: 0 0 0 4px;
}
.status-steps::before {
  content: '';
  position: absolute;
  left: 7px;
  top: 8px;
  bottom: 8px;
  width: 1px;
  background: #d2d2d2;
}
.status-steps li {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 29px;
  font-size: 13px;
  font-weight: 500;
  color: #a3a3a3;
  position: relative;
  padding-left: 0;
}
.status-steps li:not(:last-child)::before { display: none; }
.status-mark {
  width: 8px;
  height: 8px;
  flex: 0 0 8px;
  margin-left: 0;
  border-radius: 50%;
  border: 0;
  background: #c8c8c8;
  position: relative;
  z-index: 1;
}
.status-steps .done { color: #444; }
.status-steps .done .status-mark {
  background: #cfcfcf;
  border: 0;
}
.status-steps .active {
  color: var(--brand);
  font-weight: 650;
}
.status-steps .active .status-mark {
  width: 10px;
  height: 10px;
  flex-basis: 10px;
  margin-left: -1px;
  background: var(--brand);
  border: 0;
  box-shadow: 0 0 0 4px rgba(253, 81, 25, 0.12);
}
.status-steps .done:not(:last-child)::before { display: none; }
.status-meta {
  margin: 16px 0 0;
  padding-top: 14px;
  border-top: 1px solid #e8e8e8;
  font-size: 12px;
  color: #858585;
}
.status-card:hover { color: #141414; }
.brand-line {
  position: absolute;
  right: 28px;
  bottom: 27px;
  z-index: 3;
  display: none;
  margin: 0;
  color: #fff;
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  line-height: 1.5;
}
.brand-dash {
  display: block;
  width: 22px;
  height: 2px;
  margin-bottom: 9px;
  background: var(--brand);
}
.below {
  padding: 0 0 24px;
}
.process {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr) 155px;
  align-items: center;
  gap: 26px;
  min-height: 112px;
  padding: 18px 24px;
  margin-bottom: 28px;
  border-top: 1px solid #e8e8e8;
  border-bottom: 1px solid #e8e8e8;
}
.process-title {
  margin: 0;
  font-size: 17px;
  font-weight: 650;
  line-height: 1.16;
  letter-spacing: 0;
  text-transform: none;
  color: #161616;
  white-space: normal;
}
.process-steps {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: center;
  min-width: 0;
  margin: 0;
  padding: 0;
}
.process-steps li {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  position: relative;
}
.process-steps li:not(:last-child)::after {
  content: '→';
  margin-left: auto;
  margin-right: 8px;
  color: #bcbcbc;
  flex: 0 0 auto;
  min-width: 0;
  height: auto;
  background: none;
}
.step-n {
  font-size: 11px;
  font-weight: 500;
  color: #a6a6a6;
  flex-shrink: 0;
}
.step-label {
  font-size: 13px;
  font-weight: 550;
  line-height: 1.15;
  color: #151515;
  white-space: nowrap;
}
.process-end {
  margin: 0;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #989898;
  line-height: 1.45;
  text-align: left;
  white-space: normal;
}
.devices {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 16px;
}
.device {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  align-items: stretch;
  overflow: hidden;
  min-height: 176px;
  height: auto;
  padding: 0;
  border: 0;
  border-radius: 18px;
  background: linear-gradient(130deg, #fafafa, #f1f1f0);
  text-align: left;
  font-family: inherit;
  cursor: pointer;
}
.device-copy {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  min-width: 0;
  padding: 16px 8px 14px 16px;
}
.device-copy strong {
  font-size: 17px;
  font-weight: 800;
  line-height: 1.15;
}
.device-copy > span:not(.device-go) {
  font-size: 12px;
  line-height: 1.35;
  color: #686b72;
}
.device-go {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  margin-top: auto;
  border-radius: 50%;
  background: #fff;
  color: #111;
  font-size: 16px;
  border: 1px solid #ececec;
  transition: transform 0.2s;
}
.device-shot {
  position: absolute;
  right: 4px;
  bottom: 7px;
  width: 54%;
  height: 126px;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  background: transparent;
  display: grid;
  place-items: center;
}
.device-shot img {
  position: absolute;
  inset: 0;
  margin: auto;
  display: block;
  width: 100%;
  height: 100%;
  min-height: 0;
  object-fit: contain;
  object-position: right bottom;
  pointer-events: none;
}
.device--smartphone .device-shot { width: 46%; }
.device--notebook .device-shot { width: 64%; }
.device--tablet .device-shot { width: 52%; }
.device--pc .device-shot {
  width: 80%;
}
.device:hover .device-go {
  transform: translateX(4px);
}
.shortcuts {
  display: grid;
  grid-template-columns: minmax(0, 1.45fr) minmax(280px, 1fr);
  gap: 10px;
}
.shortcut {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  min-height: 64px;
  padding: 10px 16px;
  border-radius: 18px;
}
.shortcut-icon {
  width: 32px;
  height: 32px;
  display: grid;
  place-items: center;
  color: var(--brand);
  flex-shrink: 0;
}
.shortcut-icon :deep(svg) {
  width: 20px;
  height: 20px;
}
.shortcut-copy {
  min-width: 0;
}
.shortcut-copy strong {
  display: block;
  margin-bottom: 2px;
  font-size: 16px;
  font-weight: 800;
  line-height: 1.2;
}
.shortcut-copy span {
  display: block;
  font-size: 13px;
  line-height: 1.35;
  color: #777;
}
.shortcut-more {
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  color: #111;
}
.shortcut.light {
  background: #f4f4f2;
  color: #111;
}
.shortcut.dark {
  background: #171717;
  color: #fff;
}
.shortcut.dark .shortcut-copy span { color: rgba(255, 255, 255, 0.58); }
.shortcut.dark .shortcut-icon { color: #fff; }
.shortcut-go {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: #2c2c2c;
  color: #fff;
  font-size: 15px;
  transition: transform 0.2s;
}
.shortcut.dark:hover .shortcut-go { transform: translateX(4px); }
.shortcut.light:hover .shortcut-more { color: var(--brand); }
@media (max-width: 1100px) {
  .hero {
    grid-template-columns: 1fr 0.92fr;
    gap: 32px;
  }
  .headline { font-size: clamp(44px, 5.3vw, 58px); }
  .strip { grid-template-columns: 1fr 1fr; }
  .strip li:nth-child(3) {
    border-left: 0;
    padding-left: 0;
  }
  .process { grid-template-columns: 130px 1fr; }
  .process-end { display: none; }
  .devices { grid-template-columns: 1fr 1fr; }
  .shortcuts { grid-template-columns: 1fr; }
}
@media (max-width: 980px) {
  .hero,
  .below { width: min(100% - 28px, 1240px); }
  .hero {
    display: flex;
    flex-direction: column;
    gap: 28px;
    min-height: 0;
    margin-top: 0;
    margin-bottom: 0;
    padding: 26px 0;
    overflow: visible;
    border-radius: 0;
    background: transparent;
  }
  .hero-left {
    width: 100%;
    min-height: 0;
    padding: 0;
  }
  .chip { margin-bottom: 16px; font-size: 10px; }
  .headline {
    max-width: none;
    font-size: clamp(36px, 9vw, 52px);
    color: #111;
  }
  .tagline { margin-top: 20px; color: #444; font-size: 16px; }
  .actions { margin-top: 26px; }
  .actions .btn-outline {
    color: #111;
    border-color: #bfbfbf;
    background: #fff;
  }
  .actions .btn-outline:hover {
    border-color: #111;
    background: #fff;
    color: #111;
  }
  .strip {
    border-top-color: #e8e8e8;
  }
  .strip li { color: #202020; }
  .strip li + li { border-left-color: #e8e8e8; }
  .hero-right {
    position: relative;
    inset: auto;
    min-height: 380px;
    height: auto;
    border-radius: 24px;
  }
  .hero-right::before {
    width: 100px;
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.13), rgba(255, 255, 255, 0));
  }
  .shot { object-position: 72% center; }
  .status-card { left: 14px; right: auto; bottom: 14px; width: min(240px, calc(100% - 28px)); }
  .brand-line { right: 16px; bottom: 16px; }
}
@media (max-width: 760px) {
  .actions {
    display: grid;
    grid-template-columns: 1fr;
  }
  .actions .btn-fill,
  .actions .btn-outline {
    width: 100%;
    min-width: 0;
    justify-content: center;
  }
  .strip { grid-template-columns: 1fr; max-width: none; }
  .strip li,
  .strip li + li {
    padding: 14px 0;
    border-left: 0;
    border-bottom: 1px solid #e8e8e8;
  }
  .hero-right { min-height: 360px; }
  .brand-line { display: none; }
  .process {
    display: block;
    min-height: 0;
    padding: 20px 0;
    margin-bottom: 22px;
    border-bottom: 0;
  }
  .process-title { margin-bottom: 18px; font-size: 19px; }
  .process-steps {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    align-items: start;
    gap: 6px;
  }
  .process-steps li { min-height: 48px; flex-direction: column; gap: 7px; align-items: flex-start; }
  .step-n { color: var(--brand); font-size: 13px; }
  .step-label { font-size: 11px; white-space: normal; }
  .process-steps li:not(:last-child)::after { display: none; }
  .devices {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .device {
    display: block;
    min-height: 164px;
    border-radius: 16px;
  }
  .device-copy {
    gap: 4px;
    padding: 12px;
    height: 164px;
  }
  .device-copy strong { font-size: 14px; }
  .device-copy > span:not(.device-go) {
    font-size: 11px;
    line-height: 1.25;
  }
  .device-go {
    width: 27px;
    height: 27px;
    font-size: 14px;
  }
  .device-shot { right: 5px; bottom: 8px; width: 62%; height: 96px; }
  .device--smartphone .device-shot { width: 52%; }
  .device--notebook .device-shot { width: 72%; }
  .device--tablet .device-shot { width: 58%; }
  .device--pc .device-shot { width: 88%; }
  .shortcut { grid-template-columns: auto minmax(0, 1fr) auto; }
  .shortcut-more { display: none; }
}
</style>
