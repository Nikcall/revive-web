<script setup lang="ts">
import { clientStageLabel, clientStatusDetail } from '~/config/track-status'

const { order, load, save, clear } = useLastOrder()
const refreshing = ref(false)

onMounted(async () => {
  const saved = load()
  if (!saved?.number || !saved?.phone) return
  refreshing.value = true
  try {
    const data = await $fetch<{ success?: boolean; order?: { device?: string; status?: string; updatedAt?: string } }>('/api/track', {
      params: { number: saved.number, phone: saved.phone },
    })
    if (data?.success && data.order) {
      save({
        number: saved.number,
        phone: saved.phone,
        device: String(data.order.device || saved.device || ''),
        status: String(data.order.status || saved.status || ''),
        updatedAt: String(data.order.updatedAt || new Date().toISOString()),
      })
    }
  } catch {
    // Keep the locally saved snapshot if the network is down.
  } finally {
    refreshing.value = false
  }
})

const updated = computed(() => {
  if (!order.value?.updatedAt) return ''
  const date = new Date(order.value.updatedAt)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
})
</script>

<template>
  <section v-if="order" class="my-repair">
    <div class="wrap">
      <article class="card">
        <p class="kicker">Мой ремонт</p>
        <p class="num">Заказ {{ order.number }}</p>
        <p v-if="order.device" class="device">{{ order.device }}</p>
        <p class="status">{{ clientStageLabel(order.status) || 'В работе' }}<small v-if="refreshing"> · обновляем</small></p>
        <p v-if="clientStatusDetail(order.status)" class="detail">{{ clientStatusDetail(order.status) }}</p>
        <p v-if="updated" class="updated">Обновлено {{ updated }}</p>
        <div class="actions">
          <NuxtLink class="open" to="/track">Открыть статус</NuxtLink>
          <button type="button" class="forget" @click="clear">Скрыть</button>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.my-repair {
  display: none;
}
@media (max-width: 980px) {
  .my-repair {
    display: block;
    padding: 8px 0 4px;
    background: #fff;
  }
}
.card {
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: 16px;
  background: #fafafa;
}
.kicker {
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--dim);
  margin-bottom: 6px;
}
.num {
  font-size: 16px;
  font-weight: 800;
}
.device {
  margin-top: 2px;
  font-size: 14px;
  color: #555;
}
.status {
  margin-top: 8px;
  font-size: 18px;
  font-weight: 800;
  color: var(--brand);
}
.status small {
  font-size: 12px;
  font-weight: 600;
  color: var(--dim);
}
.detail,
.updated {
  margin-top: 4px;
  font-size: 13px;
  color: var(--dim);
}
.actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 12px;
}
.open {
  font-size: 14px;
  font-weight: 800;
  color: var(--brand);
}
.forget {
  border: 0;
  background: none;
  color: #888;
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
</style>
