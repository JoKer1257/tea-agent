<template>
  <section class="super-shell">
    <header class="super-shell__header">
      <p class="super-shell__eyebrow">Super Admin</p>
      <h1 class="super-shell__title">平台控制台</h1>
    </header>
    <main class="super-shell__content">
      <slot />
    </main>
  </section>
</template>

<style scoped>
.super-shell {
  min-height: 100vh;
  padding: 24px;
  background: linear-gradient(180deg, #eef3f0 0%, #fafcfb 100%);
}

.super-shell__header {
  margin-bottom: 24px;
}

.super-shell__eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #24392a;
}

.super-shell__title {
  margin: 0;
  font-size: 28px;
  color: #24392a;
}
</style>
