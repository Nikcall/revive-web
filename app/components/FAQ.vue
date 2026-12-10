<script setup lang="ts">
import type { CmsFaq } from '~/types/cms'

defineProps<{ items: CmsFaq[] }>()
const open = ref<number | null>(null)
</script>

<template>
  <section class="faq" id="faq">
    <div class="wrap">
      <h2>Частые вопросы</h2>
      <p class="lead">Коротко отвечаем на вопросы о диагностике, ремонте, оплате и гарантии.</p>
      <div class="list">
        <article v-for="(item, i) in items" :key="item.question">
          <button type="button" :aria-expanded="open === i" @click="open = open === i ? null : i">
            <span class="q">{{ item.question }}</span>
            <span class="plus" aria-hidden="true">{{ open === i ? '−' : '+' }}</span>
          </button>
          <div v-show="open === i" class="a">
            <p>{{ item.answer }}</p>
            <NuxtLink v-if="item.cta_href && item.cta_text" :to="item.cta_href" class="cta">{{ item.cta_text }} →</NuxtLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.faq {
  padding: 100px 0;
  background: #f5f5f5;
}
h2 {
  font-size: clamp(28px, 4vw, 42px);
  margin-bottom: 8px;
}
.lead {
  color: var(--dim);
  margin-bottom: 28px;
  max-width: 560px;
}
.list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
article {
  background: #fff;
  border-radius: 12px;
  border: 1px solid var(--border);
  overflow: hidden;
}
button {
  width: 100%;
  text-align: left;
  background: none;
  border: 0;
  padding: 18px 20px;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}
.q { flex: 1; }
.plus {
  color: var(--brand);
  font-size: 22px;
  line-height: 1;
  flex-shrink: 0;
}
.a {
  padding: 0 20px 18px;
}
.a p {
  color: #444;
  line-height: 1.6;
  margin: 0;
}
.cta {
  display: inline-block;
  margin-top: 10px;
  color: var(--brand);
  font-weight: 700;
  font-size: 14px;
}
.cta:hover { opacity: 0.8; }
@media (max-width: 480px) {
  .faq { padding: 56px 0; }
  button { padding: 16px; font-size: 15px; }
  .a { padding: 0 16px 14px; font-size: 15px; }
}
@media (max-width: 880px) {
  .faq { padding: 72px 0; }
}
</style>
