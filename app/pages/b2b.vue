<script setup lang="ts">
import { iconSvg } from '~/config/icons'

usePageSeo({
  title: 'Техническая помощь для компаний в Сургуте — REVIVE',
  description: 'Диагностика, ремонт и обслуживание компьютеров и ноутбуков сотрудников в Сургуте. Понятный подрядчик без собственного IT-специалиста.',
  canonical: '/b2b',
})
useBreadcrumb([
  { name: 'Главная', href: '/' },
  { name: 'Для бизнеса', href: '/b2b' },
])

const { public: { siteUrl } } = useRuntimeConfig()
const reqUrl = useRequestURL()
const baseUrl = (siteUrl && !siteUrl.includes('localhost')) ? siteUrl : `${reqUrl.protocol}//${reqUrl.host}`

useJsonLd({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: 'Техническая помощь для компаний в Сургуте',
  description: 'Диагностика, ремонт и обслуживание компьютеров и ноутбуков сотрудников в Сургуте.',
  url: `${baseUrl}/b2b`,
  serviceType: 'IT-обслуживание и ремонт компьютерной техники для бизнеса',
  provider: {
    '@type': 'RepairService',
    name: 'REVIVE',
    url: baseUrl,
  },
  areaServed: {
    '@type': 'City',
    name: 'Сургут',
  },
})

const heroText = 'Диагностика, ремонт и обслуживание компьютеров, ноутбуков и рабочих мест сотрудников. Помогаем поддерживать технику в рабочем состоянии и минимизировать простои.'

const heroBenefits = [
  { icon: 'clock', text: 'Разовые и регулярные работы' },
  { icon: 'tools', text: 'Диагностика и ремонт техники' },
  { icon: 'cog', text: 'Обслуживание и профилактика' },
  { icon: 'laptop', text: 'Поддержка рабочих мест' },
  { icon: 'file', text: 'Понятные условия и документы' },
]

const advantages = [
  { icon: 'file', title: 'Удобно', text: 'Минимум ваших временных затрат' },
  { icon: 'shield', title: 'Надёжно', text: 'Качественный ремонт и стабильная работа' },
  { icon: 'price', title: 'Выгодно', text: 'Прозрачные цены и гибкие условия' },
  { icon: 'handshake', title: 'Для вашего бизнеса', text: 'Индивидуальный подход и сопровождение' },
]

const services = [
  { icon: 'cog', title: 'Диагностика и ремонт', text: 'ПК, ноутбуки, моноблоки, рабочие места' },
  { icon: 'laptop', title: 'Обслуживание и профилактика', text: 'Чистка, замена термопасты, оптимизация' },
  { icon: 'software', title: 'Настройка и ПО', text: 'Windows, драйверы, офисные программы' },
  { icon: 'cpu', title: 'Замена комплектующих', text: 'SSD, RAM, блоки питания и другие детали' },
  { icon: 'handshake', title: 'Удобная работа', text: 'Забор техники по договорённости, документы для организаций' },
]
</script>

<template>
  <main class="page">
    <section class="hero">
      <div class="hero-card">
        <img class="hero-scene" src="/images/media/b2b-office-v2.webp" alt="Офисная техника, которую обслуживает REVIVE" width="1677" height="938" fetchpriority="high" decoding="async" />
        <div class="hero-shade" aria-hidden="true" />
        <div class="hero-copy">
          <p class="ol"><span class="dash" aria-hidden="true" />Для бизнеса</p>
          <h1>Техническая помощь для компаний</h1>
          <p>{{ heroText }}</p>
          <a class="btn-fill" href="#order-form">
            Обсудить обслуживание
            <span aria-hidden="true">→</span>
          </a>
        </div>
        <aside class="hero-benefits" aria-label="Преимущества работы с REVIVE">
          <ul>
            <li v-for="item in heroBenefits" :key="item.text">
              <span class="benefit-icon" aria-hidden="true" v-html="iconSvg(item.icon)" />
              {{ item.text }}
            </li>
          </ul>
        </aside>
      </div>
    </section>

    <section class="advantages" aria-label="Почему выбирают REVIVE">
      <div class="wrap">
        <ul>
          <li v-for="item in advantages" :key="item.title">
            <span class="advantage-icon" aria-hidden="true" v-html="iconSvg(item.icon)" />
            <div>
              <strong>{{ item.title }}</strong>
              <span>{{ item.text }}</span>
            </div>
          </li>
        </ul>
      </div>
    </section>

    <section class="help-cta">
      <div class="wrap">
        <div class="help-card">
          <span class="help-icon" aria-hidden="true" v-html="iconSvg('tools')" />
          <div>
            <h2>Нужна техническая помощь для вашей компании?</h2>
            <p>Оставьте заявку — свяжемся, обсудим задачи и предложим оптимальное решение.</p>
          </div>
          <a class="help-button" href="#order-form">Отправить заявку</a>
        </div>
      </div>
    </section>

    <section class="services">
      <div class="wrap">
        <div class="services-head">
          <div>
            <p class="section-label">Услуги для компаний</p>
            <h2>Что можем взять на себя</h2>
          </div>
          <p>От разового ремонта одного устройства до регулярного обслуживания техники сотрудников.</p>
        </div>
        <ul class="grid">
          <li v-for="item in services" :key="item.title">
            <span class="svc-icon" aria-hidden="true" v-html="iconSvg(item.icon)" />
            <strong>{{ item.title }}</strong>
            <span>{{ item.text }}</span>
          </li>
        </ul>
      </div>
    </section>
  </main>
</template>

<style scoped>
.page {
  padding-top: var(--header-h);
  background: linear-gradient(180deg, #fff 0, #f8f8f6 100%);
}
.hero {
  padding: 28px 0 22px;
}
.hero-card {
  position: relative;
  width: min(1200px, calc(100% - 48px));
  min-height: 578px;
  margin: 0 auto;
  overflow: hidden;
  border-radius: 26px;
  background: #151515;
  box-shadow: 0 24px 65px rgba(18, 18, 18, 0.12);
}
.hero-scene {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
}
.hero-shade {
  position: absolute;
  inset: 0;
  z-index: 1;
  background:
    linear-gradient(90deg, rgba(3, 5, 5, 0.94) 0%, rgba(4, 6, 6, 0.82) 35%, rgba(6, 8, 8, 0.2) 66%, rgba(6, 8, 8, 0.48) 100%),
    linear-gradient(0deg, rgba(2, 3, 3, 0.42), transparent 52%);
}
.hero-copy {
  position: relative;
  z-index: 2;
  min-width: 0;
  width: min(58%, 630px);
  padding: 76px 0 60px clamp(34px, 5.2vw, 66px);
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.hero-copy .ol {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 10px;
  margin: 0 0 22px;
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.dash {
  width: 18px;
  height: 2px;
  background: var(--brand);
}
h1 {
  max-width: 13ch;
  margin: 0 0 25px;
  font-size: clamp(46px, 4.45vw, 62px);
  font-weight: 800;
  letter-spacing: -0.05em;
  line-height: 0.98;
  color: #fff;
}
.hero-copy > p:not(.ol) {
  max-width: 545px;
  margin: 0;
  font-size: 18px;
  line-height: 1.48;
  color: rgba(255, 255, 255, 0.87);
}
.hero-copy .btn-fill {
  align-self: flex-start;
  margin-top: 30px;
  box-shadow: none;
}
.hero-copy .btn-fill:hover {
  transform: none;
  box-shadow: none;
}
.hero-benefits {
  position: absolute;
  right: 32px;
  bottom: 42px;
  z-index: 2;
  width: min(34%, 410px);
  padding: 27px 30px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 20px;
  background: rgba(13, 15, 15, 0.8);
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.28);
  backdrop-filter: blur(14px);
}
.hero-benefits ul {
  display: grid;
  gap: 20px;
  list-style: none;
}
.hero-benefits li {
  display: flex;
  align-items: center;
  gap: 17px;
  min-height: 31px;
  font-size: 16px;
  line-height: 1.28;
  color: #fff;
}
.benefit-icon {
  width: 28px;
  height: 28px;
  flex: 0 0 28px;
  display: grid;
  place-items: center;
  color: #fff;
}
.benefit-icon :deep(svg) {
  width: 25px;
  height: 25px;
}
.advantages {
  padding: 8px 0 30px;
}
.advantages ul {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  list-style: none;
}
.advantages li {
  display: flex;
  align-items: center;
  gap: 18px;
  min-height: 88px;
  padding: 12px 27px;
}
.advantages li + li {
  border-left: 1px solid #dededc;
}
.advantage-icon,
.help-icon {
  width: 58px;
  height: 58px;
  flex: 0 0 58px;
  display: grid;
  place-items: center;
  border: 1px solid #ffd9cb;
  border-radius: 50%;
  background: #fffafa;
  color: var(--brand);
}
.advantage-icon :deep(svg),
.help-icon :deep(svg) {
  width: 25px;
  height: 25px;
}
.advantages strong,
.advantages span:not(.advantage-icon) {
  display: block;
}
.advantages strong {
  margin-bottom: 5px;
  font-size: 16px;
  line-height: 1.2;
}
.advantages span:not(.advantage-icon) {
  font-size: 14px;
  line-height: 1.35;
  color: #666b74;
}
.help-cta {
  padding: 8px 0 54px;
}
.help-card {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 24px;
  min-height: 108px;
  padding: 18px 28px;
  border: 1px solid #e4e4e1;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.76);
}
.help-icon {
  width: 62px;
  height: 62px;
  flex-basis: 62px;
  background: var(--soft);
}
.help-card h2 {
  margin: 0 0 6px;
  font-size: 19px;
  font-weight: 800;
  line-height: 1.2;
}
.help-card p {
  margin: 0;
  color: #676b73;
  font-size: 15px;
  line-height: 1.4;
}
.help-button {
  min-width: 210px;
  padding: 16px 22px;
  border: 2px solid #151515;
  border-radius: 12px;
  text-align: center;
  font-size: 15px;
  font-weight: 750;
  color: #151515;
  transition: background .2s ease, color .2s ease;
}
.help-button:hover {
  background: #151515;
  color: #fff;
}
.services {
  padding: 26px 0 80px;
}
.services-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(300px, 430px);
  gap: 40px;
  align-items: end;
  margin-bottom: 28px;
}
.section-label {
  margin: 0 0 12px;
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.services h2 {
  margin: 0;
  font-size: clamp(32px, 4vw, 46px);
  font-weight: 800;
  letter-spacing: -0.045em;
  line-height: 1.04;
}
.services-head > p {
  margin: 0;
  color: #6b6d72;
  font-size: 16px;
  line-height: 1.55;
}
.grid {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 14px;
}
.grid li {
  grid-column: span 2;
  min-height: 214px;
  padding: 26px;
  border: 1px solid #e9e9e6;
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.9);
  box-shadow: 0 14px 38px rgba(18, 18, 18, 0.045);
}
.grid li:nth-last-child(-n + 2) { grid-column: span 3; }
.grid .svc-icon {
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  border-radius: 50%;
  background: var(--soft);
  color: var(--brand);
  display: grid;
  place-items: center;
  margin-bottom: 24px;
  line-height: 0;
}
.grid .svc-icon :deep(svg) {
  display: block;
  width: 20px;
  height: 20px;
  margin: 0;
  color: inherit;
}
.grid strong {
  display: block;
  max-width: 18ch;
  margin-bottom: 10px;
  font-size: 18px;
  font-weight: 800;
  line-height: 1.25;
}
.grid > li > span:not(.svc-icon) {
  display: block;
  font-size: 14px;
  line-height: 1.45;
  color: #777;
}
@media (max-width: 1100px) {
  .hero-card {
    width: min(100% - 32px, 1120px);
  }
  .hero-copy { padding-left: 42px; }
  h1 { font-size: clamp(40px, 4.8vw, 52px); }
  .hero-benefits { right: 24px; width: min(38%, 380px); }
  .advantages li { padding-inline: 18px; }
  .advantages li { gap: 13px; }
}
@media (max-width: 880px) {
  .hero { padding-top: 20px; }
  .hero-card { min-height: 620px; }
  .hero-copy { width: min(64%, 520px); padding: 58px 0 45px 40px; }
  .hero-benefits { right: 20px; bottom: 28px; width: min(41%, 330px); padding: 23px; }
  .hero-benefits ul { gap: 15px; }
  .hero-benefits li { gap: 12px; font-size: 14px; }
  .advantages ul { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .advantages li:nth-child(3) { border-left: 0; }
  .advantages li:nth-child(n + 3) { border-top: 1px solid #dededc; }
  .help-card { grid-template-columns: auto minmax(0, 1fr); }
  .help-button { grid-column: 1 / -1; width: 100%; }
  .services { padding-top: 32px; }
  .services-head { grid-template-columns: 1fr; gap: 14px; }
  .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .grid li,
  .grid li:nth-last-child(-n + 2) { grid-column: span 1; }
  .grid li:last-child { grid-column: 1 / -1; }
}
@media (max-width: 640px) {
  .hero { padding: 12px 0 22px; }
  .hero-card {
    width: calc(100% - 24px);
    border-radius: 22px;
    min-height: 0;
  }
  .hero-scene { object-position: 63% center; }
  .hero-shade { background: linear-gradient(180deg, rgba(3, 5, 5, .9) 0%, rgba(3, 5, 5, .72) 45%, rgba(3, 5, 5, .93) 100%); }
  .hero-copy { width: auto; padding: 34px 22px 27px; }
  .hero-copy .ol { margin-bottom: 16px; }
  h1 {
    margin-bottom: 20px;
    font-size: clamp(34px, 10vw, 42px);
    line-height: 1;
  }
  .hero-copy > p:not(.ol) { font-size: 16px; line-height: 1.48; }
  .hero-copy .btn-fill { width: 100%; justify-content: center; }
  .hero-benefits {
    position: relative;
    right: auto;
    bottom: auto;
    z-index: 2;
    width: auto;
    margin: 0 16px 16px;
    padding: 21px 18px;
    border-radius: 17px;
  }
  .hero-benefits ul { gap: 14px; }
  .hero-benefits li { font-size: 14px; }
  .benefit-icon { width: 23px; height: 23px; flex-basis: 23px; }
  .benefit-icon :deep(svg) { width: 22px; height: 22px; }
  .advantages { padding: 0 0 22px; }
  .advantages li { min-height: 108px; padding: 15px 9px; gap: 12px; }
  .advantage-icon { width: 46px; height: 46px; flex-basis: 46px; }
  .advantage-icon :deep(svg) { width: 21px; height: 21px; }
  .advantages strong { font-size: 15px; }
  .advantages span:not(.advantage-icon) { font-size: 12px; }
  .help-cta { padding: 2px 0 34px; }
  .help-card { display: flex; flex-direction: column; align-items: flex-start; gap: 16px; padding: 22px; }
  .help-icon { width: 54px; height: 54px; flex-basis: 54px; }
  .help-card h2 { font-size: 18px; }
  .help-card p { font-size: 14px; }
  .help-button { width: 100%; }
  .services { padding: 28px 0 56px; }
  .services-head { margin-bottom: 22px; }
  .services h2 { font-size: 34px; }
  .grid { grid-template-columns: 1fr; }
  .grid li,
  .grid li:last-child {
    grid-column: span 1;
    min-height: 0;
    padding: 22px;
  }
  .grid .svc-icon { margin-bottom: 18px; }
}
</style>
