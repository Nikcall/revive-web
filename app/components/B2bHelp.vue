<script setup lang="ts">
const props = defineProps<{
  title?: string
  text?: string
  paragraphs?: string[]
  ctaText?: string
  ctaHref?: string
}>()

const DEFAULT_PARAGRAPHS = [
  'Диагностика, ремонт и обслуживание компьютеров, ноутбуков и рабочих мест сотрудников.',
  'Помогаем с неисправностями техники, заменой комплектующих, обслуживанием, настройкой и восстановлением работоспособности устройств.',
  'Подойдёт небольшим компаниям, которым нужен понятный технический подрядчик без собственного IT-специалиста или сервисного инженера.',
]

const lines = computed(() => {
  if (props.paragraphs?.length) return props.paragraphs
  if (props.text) return [props.text]
  return DEFAULT_PARAGRAPHS
})
</script>

<template>
  <section class="b2b" id="org">
    <img class="shot" src="/images/media/b2b-office-v2.webp" alt="Офисная техника, которую обслуживает REVIVE" width="1677" height="938" loading="lazy" decoding="async" />
    <div class="veil" aria-hidden="true" />
    <div class="wrap">
      <p class="ol"><span class="dash" aria-hidden="true" />Для бизнеса</p>
      <h2>{{ title || 'Техническая помощь для компаний' }}</h2>
      <div class="copy">
        <p v-for="line in lines" :key="line">{{ line }}</p>
      </div>
      <a class="cta" :href="ctaHref || '/b2b'">
        {{ ctaText || 'Для организаций' }}
        <span aria-hidden="true">→</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.b2b {
  position: relative;
  min-height: 560px;
  display: grid;
  align-items: center;
  color: #fff;
  overflow: hidden;
}
.shot {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 52%;
}
.veil {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(90deg, rgba(8, 8, 8, 0.82) 0%, rgba(8, 8, 8, 0.55) 42%, rgba(8, 8, 8, 0.12) 72%, transparent 100%),
    linear-gradient(180deg, rgba(8, 8, 8, 0.18) 0%, transparent 28%, rgba(8, 8, 8, 0.28) 100%);
}
.wrap {
  position: relative;
  z-index: 1;
  padding-top: 72px;
  padding-bottom: 72px;
}
.ol {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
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
h2 {
  max-width: 14ch;
  margin-bottom: 20px;
  font-size: clamp(28px, 4.4vw, 48px);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.04em;
}
.copy {
  max-width: 540px;
  margin-bottom: 28px;
}
.copy p {
  margin-bottom: 12px;
  font-size: 16px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.78);
}
.copy p:last-child { margin-bottom: 0; }
.cta {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: var(--brand);
  color: #fff;
  padding: 16px 28px;
  border-radius: 12px;
  font-size: 15px;
  font-weight: 800;
}
.cta:hover { background: #e04518; color: #fff; }
@media (max-width: 880px) {
  .b2b { min-height: 0; }
  .wrap { padding-top: 48px; padding-bottom: 48px; }
  h2 { max-width: none; }
  .shot { object-position: 62% 50%; }
}
@media (max-width: 480px) {
  .copy p { font-size: 15px; }
  .cta { width: 100%; justify-content: center; }
}
</style>
