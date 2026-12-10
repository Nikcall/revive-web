<script setup lang="ts">
import type { CmsPromo } from '~/types/cms'
import { iconSvg } from '~/config/icons'

const props = defineProps<{ promos: CmsPromo[] }>()

const DEAL_FACTS = [
  { icon: 'shield', text: 'Честная диагностика' },
  { icon: 'file', text: 'Прозрачные цены' },
  { icon: 'tools', text: 'Гарантия на ремонт' },
]

const items = computed(() =>
  props.promos
    .filter((promo) => promo.active !== false)
    .map((promo) => {
      const match = (promo.badge || '').match(/(\d+)\s*%/)
      const leftover = (promo.badge || '')
        .replace(/скидка/ig, '')
        .replace(match?.[0] || '', '')
        .replace(/\s+/g, ' ')
        .trim()
      const deal = match
        ? {
            percent: `${match[1]}%`,
            label: leftover || 'НА ПЕРВЫЙ РЕМОНТ',
          }
        : null
      return {
        promo,
        deal,
        heading: promo.title || 'Ремонт с уважением к вам и вашей технике.',
        photo: promo.image || '/images/media/promo-repair-bg.jpg',
      }
    }),
)
</script>

<template>
  <section
    v-for="item in items"
    :key="item.promo.title || item.promo.badge"
    :class="item.deal ? 'promo-discount' : 'promo'"
  >
    <template v-if="item.deal">
      <div class="promo-bg" :style="{ backgroundImage: `url('${item.photo}')` }" />
      <div class="promo-content">
        <div class="promo-badges">
          <span class="promo-badge primary">Скидка {{ item.deal.percent }}</span>
          <span class="promo-badge secondary">{{ item.deal.label }}</span>
        </div>
        <h2>Ремонт с уважением к вам и вашей технике.</h2>
        <p class="promo-process">
          Диагностика → согласование стоимости → ремонт.<br>
          Без неожиданных работ и доплат.
        </p>
        <div class="promo-action">
          <a :href="item.promo.cta_href || '#order'" class="promo-btn">
            {{ item.promo.cta_text || 'Получить скидку' }}
            <span aria-hidden="true">→</span>
          </a>
          <p class="promo-note">Скидка применяется к первому заказу</p>
        </div>
        <ul class="promo-points">
          <li v-for="fact in DEAL_FACTS" :key="fact.text">
            <span class="promo-icon" aria-hidden="true" v-html="iconSvg(fact.icon)" />
            {{ fact.text }}
          </li>
        </ul>
      </div>
    </template>
    <div v-else class="wrap">
      <div class="card">
        <p v-if="item.promo.badge" class="eyebrow">{{ item.promo.badge }}</p>
        <div class="plain">
          <h2 v-if="item.heading">{{ item.heading }}</h2>
          <p v-if="item.promo.subtitle" class="plain-sub">{{ item.promo.subtitle }}</p>
        </div>
        <a class="btn-fill" :href="item.promo.cta_href">
          {{ item.promo.cta_text }}
          <span aria-hidden="true">→</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.promo {
  padding: 8px 0 48px;
  background: #fff;
}
.promo-discount {
  position: relative;
  overflow: hidden;
  width: min(1180px, calc(100% - 48px));
  min-height: 470px;
  margin: 80px auto;
  border-radius: 26px;
  background: #111;
  color: #fff;
}
.promo-bg {
  position: absolute;
  inset: 0;
  background-color: #0f0f0f;
  background-position: 86% center;
  background-size: cover;
  background-repeat: no-repeat;
}
.promo-bg::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    #0f0f0f 0%,
    rgba(15, 15, 15, 0.96) 38%,
    rgba(15, 15, 15, 0.55) 58%,
    rgba(15, 15, 15, 0.12) 78%,
    transparent 100%
  );
}
.promo-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;
  width: 58%;
  min-height: 470px;
  padding: 42px 40px;
}
.promo-badges {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 20px;
}
.promo-badge {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 1;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}
.promo-badge.primary {
  color: #fff;
  background: var(--brand);
}
.promo-badge.secondary {
  color: #f4f4f4;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: rgba(255, 255, 255, 0.035);
}
.promo-content h2 {
  max-width: 600px;
  margin: 0;
  font-size: clamp(38px, 4vw, 58px);
  line-height: 1.03;
  letter-spacing: -0.04em;
  font-weight: 700;
}
.promo-process {
  margin: 24px 0 0;
  font-size: 17px;
  line-height: 1.55;
  color: rgba(255, 255, 255, 0.68);
}
.promo-action {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  margin-top: 30px;
}
.promo-btn {
  min-width: 220px;
  min-height: 54px;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  box-sizing: border-box;
  padding: 0 22px;
  border-radius: 12px;
  color: #fff;
  background: var(--brand);
  text-decoration: none;
  font-size: 15px;
  font-weight: 700;
  transition: transform 0.2s ease, background-color 0.2s ease;
}
.promo-btn:hover {
  transform: translateY(-2px);
  background: #ed4914;
  color: #fff;
}
.promo-btn span { transition: transform 0.2s ease; }
.promo-btn:hover span { transform: translateX(4px); }
.promo-note {
  margin: 10px 0 0;
  font-size: 12px;
  line-height: 1.4;
  color: rgba(255, 255, 255, 0.46);
}
.promo-points {
  display: flex;
  align-items: center;
  list-style: none;
  margin: 30px 0 0;
  padding: 0;
}
.promo-points li {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 28px;
  padding: 0 22px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  color: rgba(255, 255, 255, 0.9);
}
.promo-points li:first-child { padding-left: 0; }
.promo-points li + li { border-left: 1px solid rgba(255, 255, 255, 0.16); }
.promo-icon {
  width: 19px;
  height: 19px;
  flex: 0 0 19px;
  color: var(--brand);
}
.promo-icon :deep(svg) {
  width: 100%;
  height: 100%;
  stroke-width: 1.6;
}
.card {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 20px 32px;
  padding: 28px 36px;
  border-radius: 24px;
  background: #f6f6f4;
}
.eyebrow {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--brand);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}
.plain { min-width: 0; }
.card h2 {
  margin: 0 0 6px;
  font-size: clamp(22px, 3vw, 28px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.15;
}
.plain-sub {
  margin: 0;
  max-width: 460px;
  color: #555;
  font-size: 16px;
  line-height: 1.5;
}
.card .btn-fill { box-shadow: none; white-space: nowrap; }
.card .btn-fill:hover { transform: none; box-shadow: none; }
@media (max-width: 900px) {
  .promo-content { width: 68%; }
  .promo-points {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0;
    width: 100%;
    margin-top: 26px;
    border-top: 1px solid rgba(255, 255, 255, 0.14);
  }
  .promo-points li,
  .promo-points li:first-child,
  .promo-points li:nth-child(3),
  .promo-points li + li {
    box-sizing: border-box;
    flex: none;
    min-height: 48px;
    padding: 13px 0;
    border-left: 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
  }
}
@media (max-width: 700px) {
  .promo-discount {
    width: calc(100% - 28px);
    min-height: 0;
    margin: 56px auto;
    border-radius: 22px;
  }
  .promo-bg { background-position: 80% 20%; }
  .promo-bg::after {
    background: linear-gradient(
      180deg,
      rgba(15, 15, 15, 0.35) 0%,
      rgba(15, 15, 15, 0.82) 38%,
      #0f0f0f 70%
    );
  }
  .promo-content {
    width: 100%;
    min-height: 580px;
    justify-content: flex-end;
    padding: 28px 22px 26px;
  }
  .promo-content h2 { font-size: clamp(34px, 10vw, 44px); }
  .promo-process { margin-top: 18px; font-size: 15px; }
  .promo-action { width: 100%; margin-top: 24px; }
  .promo-btn { width: 100%; }
  .promo-points {
    display: grid;
    grid-template-columns: 1fr;
    gap: 0;
    width: 100%;
    margin-top: 26px;
    border-top: 1px solid rgba(255, 255, 255, 0.14);
  }
  .promo-points li,
  .promo-points li:first-child,
  .promo-points li:nth-child(3) {
    padding: 13px 0;
    border-left: 0;
    border-bottom: 1px solid rgba(255, 255, 255, 0.14);
    flex: none;
  }
  .card { grid-template-columns: 1fr; padding: 24px; }
  .card .btn-fill { width: 100%; justify-content: center; }
}
</style>
