<script setup lang="ts">
const props = withDefaults(defineProps<{
  text: string
  tone?: 'dark' | 'light'
}>(), {
  tone: 'dark',
})

const parts = computed(() => String(props.text || '').split(/(REVIVE)/g).filter(Boolean))
</script>

<template>
  <span class="brand-text">
    <template v-for="(part, index) in parts" :key="`${part}-${index}`">
      <span v-if="part === 'REVIVE'" class="brand-word" :class="`brand-word--${tone}`">
        <span class="brand-re">RE</span><span class="brand-vive">VIVE</span>
      </span>
      <template v-else>{{ part }}</template>
    </template>
  </span>
</template>
