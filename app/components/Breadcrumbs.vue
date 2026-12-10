<script setup lang="ts">
defineProps<{
  items: { name: string; href: string }[]
}>()
</script>

<template>
  <nav class="crumbs" aria-label="Навигация">
    <ol>
      <li v-for="(item, i) in items" :key="item.href">
        <span v-if="i === items.length - 1" aria-current="page">{{ item.name }}</span>
        <NuxtLink v-else :to="item.href">{{ item.name }}</NuxtLink>
      </li>
    </ol>
  </nav>
</template>

<style scoped>
.crumbs {
  padding: 12px 0 0;
  margin-bottom: 18px;
}
ol {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  list-style: none;
  font-size: 13px;
  color: var(--dim);
}
li:not(:last-child)::after {
  content: '/';
  margin-left: 10px;
  color: #ccc;
}
a:hover { color: var(--brand); }
li:last-child span { color: #555; }
</style>
