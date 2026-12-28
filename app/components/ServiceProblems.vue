<script setup lang="ts">
import { QUIZ_PROBLEMS } from '~/config/quiz-problems'

const props = defineProps<{ device: string }>()
const hints: Record<string, Record<string, string>> = {
  pc: {
    dead: 'Проверим кнопку запуска, блок питания и материнскую плату.',
    nosignal: 'Проверим видеовыход, видеокарту и оперативную память.',
    slow: 'Проверим состояние диска и загрузку памяти. Подскажем, нужен ли апгрейд.',
    clean: 'Оценим нагрев под нагрузкой, состояние радиаторов и вентиляторов.',
  },
  notebook: {
    dead: 'Проверим адаптер, разъём питания и цепи запуска на плате.',
    charge: 'Выясним, где проблема — в зарядном устройстве, батарее или плате.',
    overheat: 'Проверим температуру, вентилятор и засорение радиатора.',
    slow: 'Проверим накопитель, оперативную память и загрузку системы.',
    screen: 'Подберём матрицу по модели ноутбука, разрешению и типу разъёма.',
  },
}
const problemCards = computed(() => (QUIZ_PROBLEMS[props.device] || [])
  .filter(item => !item.unknown).slice(0, 5))

function openDeviceQuiz(problemId: string) {
  window.dispatchEvent(new CustomEvent('quiz:device', { detail: { device: props.device, problemId } }))
}
</script>

<template>
  <section v-if="problemCards.length" class="problems">
    <div class="wrap">
      <h2>Частые неисправности</h2>
      <ul>
        <li v-for="item in problemCards" :key="item.id">
          <button type="button" @click="openDeviceQuiz(item.id)">
            <strong>{{ item.label }}</strong>
            <span>{{ hints[device]?.[item.id] || 'Подберём услугу и ориентир по стоимости' }}</span>
          </button>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.problems { padding: 28px 0 8px; }
.problems h2 { font-size: 24px; margin-bottom: 16px; }
.problems ul {
  list-style: none;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(190px, 100%), 1fr));
  gap: 10px;
}
.problems button {
  width: 100%;
  height: 100%;
  min-height: 118px;
  padding: 16px;
  border: 0;
  border-radius: 18px;
  background: #f5f5f5;
  text-align: left;
  font: inherit;
  cursor: pointer;
}
.problems strong { display: block; font-size: 15px; margin-bottom: 6px; }
.problems span { font-size: 14px; color: #555; line-height: 1.45; }
.problems button:hover, .problems button:focus-visible { background: #eaeaea; }
@media (max-width: 980px) {
  .problems ul { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
  .problems ul { grid-template-columns: 1fr; }
  .problems button { min-height: 0; }
}
</style>
