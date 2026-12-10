<script setup lang="ts">
type Step = { title: string; text: string; icon?: string }

const props = defineProps<{
  eyebrow?: string
  title?: string
  steps?: Step[]
  coverImage?: string
  coverTitle?: string
  quote?: string
}>()

const list = computed(() => props.steps || [])
</script>

<template>
  <section class="steps-wrap">
    <div class="steps">
      <div class="wrap">
        <p v-if="eyebrow" class="ol">{{ eyebrow }}</p>
        <h2><BrandText :text="title || ''" /></h2>
        <ol>
          <li v-for="(step, index) in list" :key="step.title">
            <span class="num">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </li>
        </ol>
        <div class="cta">
          <a class="btn-fill" href="#order">Оставить заявку</a>
          <p class="cta-note">Свяжемся с вами и уточним детали.</p>
        </div>
      </div>
    </div>
    <div v-if="quote" class="quote">
      <div class="wrap">
        <p>{{ quote }}</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.cover {
  position: relative;
  min-height: 48vh;
  display: grid;
  place-items: center;
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  text-align: center;
  color: #fff;
}
.veil {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
}
.cover p {
  position: relative;
  z-index: 1;
  font-size: clamp(26px, 4vw, 42px);
  font-weight: 700;
  max-width: 820px;
  padding: 48px 24px;
  line-height: 1.25;
}
.steps {
  padding: 100px 0 80px;
  background: #fff;
  text-align: center;
}
.ol {
  color: var(--brand);
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  margin-bottom: 16px;
  font-size: 13px;
}
h2 {
  font-size: clamp(26px, 4vw, 36px);
  max-width: 860px;
  margin: 0 auto 56px;
  line-height: 1.2;
  font-weight: 800;
}
ol {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 28px;
  list-style: none;
  text-align: center;
  margin-bottom: 48px;
}
.cta {
  display: grid;
  justify-items: center;
  gap: 10px;
}
.cta-note {
  margin: 0;
  color: var(--dim);
  font-size: 14px;
}
li {
  position: relative;
}
.num {
  display: block;
  margin-bottom: 12px;
  color: var(--brand);
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}
h3 {
  margin: 0 0 10px;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.25;
}
p {
  color: #333;
  line-height: 1.6;
  font-size: 15px;
}
.quote {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  background: url('/images/media/reviews-quote-bg.webp') center / cover no-repeat;
  padding: 72px 0;
  text-align: center;
}
.quote::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background: rgba(255, 255, 255, 0.76);
}
.quote .wrap {
  position: relative;
  z-index: 1;
}
.quote p {
  max-width: 760px;
  margin: 0 auto;
  font-size: 20px;
  line-height: 1.65;
  color: #222;
}
@media (min-width: 1025px) {
  li:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 14px;
    left: calc(50% + 32px);
    width: calc(100% - 64px);
    height: 1px;
    background: var(--border);
  }
}
@media (max-width: 1024px) {
  ol { grid-template-columns: 1fr 1fr; gap: 32px 24px; }
}
@media (max-width: 880px) {
  .cover { background-attachment: scroll; min-height: 36vh; }
  .steps { padding: 64px 0 48px; }
}
@media (max-width: 580px) {
  ol { grid-template-columns: 1fr; }
}
@media (max-width: 480px) {
  .steps { padding: 48px 0 32px; }
  h3 { font-size: 18px; }
  .quote { padding: 48px 0; }
  .quote p { font-size: 17px; }
}
</style>
