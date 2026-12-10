<template>
  <div class="qr-shell">
    <slot />
  </div>
</template>

<style scoped>
.qr-shell {
  min-height: 100vh;
  max-width: 100%;
  overflow-x: clip;
  background: #fff;
}
</style>
