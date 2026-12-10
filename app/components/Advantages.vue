<script setup lang="ts">
import { iconSvg } from '~/config/icons'

type CareItem = { title: string; text: string; html?: string; icon?: string }

const careIcons = ['carePrice', 'careDiag', 'careStatus', 'careWarranty']

withDefaults(defineProps<{
  items: CareItem[]
  compact?: boolean
  title?: string
  lead?: string
  photo?: string
}>(), {
  title: '',
  lead: 'Понятный ремонт без неожиданных работ и доплат.',
  photo: '/images/media/diagnostics-hero-v2.png',
})
</script>

<template>
  <section class="adv" :class="{ compact }">
    <div class="wrap">
      <template v-if="compact">
        <h2>Мы заботимся о вашем удобстве и качестве нашего сервиса</h2>
        <ul class="compact-list">
          <li v-for="item in items" :key="item.title">
            <div>
              <h3>{{ item.title }}</h3>
              <p>{{ item.html || item.text }}</p>
            </div>
          </li>
        </ul>
      </template>
      <template v-else>
        <div class="feature-hero">
          <img :src="photo" alt="Диагностика устройства в мастерской REVIVE" width="1600" height="600" loading="lazy" decoding="async" />
          <div class="feature-copy">
            <p class="feature-label">Диагностика</p>
            <p class="feature-title">Проверяем устройство</p>
            <p class="feature-text">Определяем причину неисправности с помощью оборудования и измерений.</p>
            <span class="feature-rule" aria-hidden="true" />
          </div>
        </div>
        <div class="benefits-heading">
          <p class="ol">Наши преимущества</p>
          <h2>{{ title || 'Почему нас выбирают' }}</h2>
          <p class="lead">{{ lead }}</p>
        </div>
        <ol class="benefits">
          <li v-for="(item, i) in items" :key="item.title">
            <div class="benefit-top">
              <span class="num">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="benefit-icon" aria-hidden="true" v-html="iconSvg(item.icon || careIcons[i] || 'check')" />
            </div>
            <h3>{{ item.title }}</h3>
            <p>{{ item.html || item.text }}</p>
          </li>
        </ol>
      </template>
    </div>
  </section>
</template>

<style scoped>
.adv {
  padding: 72px 0 96px;
  background: #fff;
}
.feature-hero {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  min-height: 390px;
  border-radius: 22px;
  background: #111;
  display: flex;
  align-items: center;
}
.feature-hero::after {
  content: '';
  position: absolute;
  z-index: 1;
  inset: 0;
  background: linear-gradient(90deg, rgba(7, 10, 14, .9) 0%, rgba(7, 10, 14, .69) 38%, rgba(7, 10, 14, .1) 78%);
}
.feature-hero img {
  position: absolute;
  z-index: 0;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 55%;
}
.feature-copy {
  position: relative;
  z-index: 2;
  max-width: 430px;
  padding: 48px 64px;
  color: #fff;
}
.feature-label {
  margin-bottom: 12px;
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: .14em;
  text-transform: uppercase;
}
.feature-title {
  margin-bottom: 16px;
  font-size: clamp(36px, 4.5vw, 58px);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -.04em;
}
.feature-text {
  font-size: 17px;
  line-height: 1.5;
  color: rgba(255, 255, 255, .86);
}
.feature-rule {
  display: block;
  width: 50px;
  height: 2px;
  margin-top: 26px;
  background: var(--brand);
}
.benefits-heading { margin: 32px 0 24px; }
.ol {
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 12px;
}
h2 {
  font-size: clamp(28px, 3.5vw, 38px);
  font-weight: 800;
  line-height: 1.15;
  letter-spacing: -0.03em;
  margin-bottom: 12px;
  text-align: left;
}
.lead {
  font-size: 17px;
  line-height: 1.5;
  color: #444;
}
.benefits {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
.benefits li {
  min-width: 0;
  padding: 0 26px;
  border-left: 1px solid #ececec;
}
.benefits li:first-child {
  padding-left: 0;
  border-left: 0;
}
.benefits li:last-child { padding-right: 0; }
.benefit-top {
  display: flex;
  align-items: flex-start;
  gap: 26px;
  min-height: 72px;
}
.num {
  color: var(--brand);
  font-size: 20px;
  font-weight: 800;
  line-height: 1.1;
}
.benefit-icon {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  color: #171717;
}
.benefit-icon :deep(svg) {
  width: 42px;
  height: 42px;
  stroke-width: 1.6;
}
h3 {
  font-size: 17px;
  font-weight: 700;
  line-height: 1.3;
  margin-bottom: 9px;
}
.benefits p {
  font-size: 14px;
  line-height: 1.48;
  color: #555;
}
.compact {
  background: #111;
  color: #fff;
  padding: 72px 0;
}
.compact h2 {
  font-size: clamp(24px, 4vw, 36px);
  margin-bottom: 32px;
}
.compact-list {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}
.compact-list li {
  background: #1a1a1a;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 14px;
  padding: 22px;
}
.compact h3 {
  font-size: 16px;
  margin-bottom: 8px;
  font-weight: 700;
}
.compact p { color: #aaa; font-size: 14px; }
@media (max-width: 980px) {
  .benefits { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 0; }
  .benefits li:nth-child(odd) { padding-left: 0; border-left: 0; }
  .feature-copy { padding: 40px; }
  .adv { padding: 64px 0; }
}
@media (max-width: 580px) {
  .compact-list { grid-template-columns: 1fr; }
  .adv { padding: 48px 0; }
  .feature-hero { min-height: 350px; border-radius: 16px; align-items: flex-end; }
  .feature-hero::after { background: linear-gradient(0deg, rgba(7, 10, 14, .94) 0%, rgba(7, 10, 14, .58) 58%, rgba(7, 10, 14, .08) 100%); }
  .feature-hero img { object-position: center; }
  .feature-copy { max-width: 100%; padding: 28px; }
  .feature-title { font-size: clamp(32px, 8vw, 42px); }
  .feature-text { font-size: 15px; }
  .benefits-heading { margin: 28px 0 24px; }
  .benefits { grid-template-columns: 1fr; gap: 0; }
  .benefits li, .benefits li:first-child, .benefits li:nth-child(odd) {
    padding: 18px 0;
    border-left: 0;
    border-top: 1px solid #ececec;
  }
  .benefit-top { min-height: 58px; }
  .benefit-icon { width: 48px; height: 48px; }
  .benefit-icon :deep(svg) { width: 36px; height: 36px; }
}
@media (max-width: 480px) {
  .compact { padding: 48px 0; }
}
</style>
