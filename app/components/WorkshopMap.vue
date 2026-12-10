<script setup lang="ts">
const mapUrl = 'https://yandex.ru/map-widget/v1/?ll=73.347182,61.272570&z=16&pt=73.347182,61.272570,pm2rdm'
const root = ref<HTMLElement | null>(null)
const isMapReady = ref(false)
const mapEnabled = ref(false)
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (!root.value || !('IntersectionObserver' in window)) {
    isMapReady.value = true
    return
  }

  observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return
    isMapReady.value = true
    observer?.disconnect()
  }, { rootMargin: '400px' })

  observer.observe(root.value)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="workshop-map">
    <iframe
      v-if="isMapReady && mapEnabled"
      :src="mapUrl"
      title="REVIVE на карте Сургута"
      loading="lazy"
      referrerpolicy="no-referrer"
    />
    <div v-else class="workshop-map__placeholder" aria-label="Карта REVIVE в Сургуте">
      <button type="button" @click="mapEnabled = true">Показать карту Яндекса</button>
      <small>Карта загрузится с внешнего сервиса после нажатия.</small>
    </div>
  </div>
</template>

<style scoped>
.workshop-map { min-height: 280px; height: 100%; overflow: hidden; border-radius: 16px; background: #f3f3f1; }
iframe { width: 100%; height: 100%; min-height: 280px; border: 0; display: block; }
.workshop-map__placeholder { min-height: 280px; height: 100%; display: grid; align-content: center; justify-items: center; gap: 10px; color: #737780; font-size: 14px; }
.workshop-map__placeholder button { border: 1px solid #bfc3c7; border-radius: 10px; padding: 12px 18px; background: #fff; color: #222; font: inherit; font-weight: 700; cursor: pointer; }
.workshop-map__placeholder small { font-size: 12px; }
</style>
