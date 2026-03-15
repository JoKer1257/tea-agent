<template>
  <section class="admin-shell">
    <header class="admin-shell__header">
      <p class="admin-shell__eyebrow">Brand Admin</p>
      <h1 class="admin-shell__title">品牌后台</h1>
    </header>
    <main class="admin-shell__content">
      <slot />
    </main>
  </section>
</template>

<style scoped>
.admin-shell {
  min-height: 100vh;
  padding: 24px;
  background: linear-gradient(180deg, #f6f2ea 0%, #fdfbf7 100%);
}

.admin-shell__header {
  margin-bottom: 24px;
}

.admin-shell__eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #bc611e;
}

.admin-shell__title {
  margin: 0;
  font-size: 28px;
  color: #24392a;
}
</style>
