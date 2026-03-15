<script setup lang="ts">
defineOptions({
  name: 'BrandAdminDemoHomePage'
})

const demoLinks = [
  {
    badge: '可演示',
    description: '查看运行时配置如何映射成品牌化预览页面。',
    phase: 'Phase 0 当前可直接走查',
    badgeTestId: 'brand-admin-demo-preview-badge',
    testId: 'brand-admin-demo-preview-link',
    href: '#/admin/brand/preview-demo',
    title: '品牌预览 Demo'
  },
  {
    badge: '占位',
    description: '进入当前配置页占位路由，后续替换成真实配置表单。',
    phase: 'Phase 0 预留实现位',
    badgeTestId: 'brand-admin-demo-config-badge',
    testId: 'brand-admin-demo-config-link',
    href: '#/admin/brand/config',
    title: '配置页占位'
  },
  {
    badge: '占位',
    description: '进入模板管理占位路由，后续接入授权与版本发布能力。',
    phase: 'Phase 0 预留实现位',
    badgeTestId: 'brand-admin-demo-templates-badge',
    testId: 'brand-admin-demo-templates-link',
    href: '#/admin/brand/templates',
    title: '模板页占位'
  }
]

const summary = {
  demoCount: demoLinks.filter((link) => link.badge === '可演示').length,
  placeholderCount: demoLinks.filter((link) => link.badge === '占位').length,
  totalCount: demoLinks.length
}
</script>

<template>
  <section class="admin-demo-home">
    <header class="admin-demo-home__header">
      <p class="admin-demo-home__eyebrow">Phase 0</p>
      <h1 class="admin-demo-home__title">品牌后台 Demo 首页</h1>
      <p class="admin-demo-home__summary">当前先开放可演示入口，方便后续逐步替换成真实后台模块。</p>
      <section class="admin-demo-home__summary-bar">
        <p class="admin-demo-home__summary-line">当前共 {{ summary.totalCount }} 个后台入口</p>
        <div class="admin-demo-home__summary-stats">
          <span class="admin-demo-home__summary-pill">
            可演示
            <strong data-testid="brand-admin-summary-demo-count">{{ summary.demoCount }}</strong>
          </span>
          <span class="admin-demo-home__summary-pill">
            占位
            <strong data-testid="brand-admin-summary-placeholder-count">{{
              summary.placeholderCount
            }}</strong>
          </span>
        </div>
      </section>
    </header>

    <nav class="admin-demo-home__grid">
      <a
        v-for="link in demoLinks"
        :key="link.href"
        :href="link.href"
        :data-testid="link.testId"
        class="admin-demo-home__card"
      >
        <span :data-testid="link.badgeTestId" class="admin-demo-home__card-badge">{{ link.badge }}</span>
        <strong class="admin-demo-home__card-title">{{ link.title }}</strong>
        <span class="admin-demo-home__card-phase">{{ link.phase }}</span>
        <span class="admin-demo-home__card-description">{{ link.description }}</span>
      </a>
    </nav>
  </section>
</template>

<style scoped>
.admin-demo-home {
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(188, 97, 30, 0.12), transparent 32%),
    linear-gradient(180deg, #f6f2ea 0%, #fdfbf7 100%);
}

.admin-demo-home__header {
  display: grid;
  gap: 10px;
  margin-bottom: 24px;
}

.admin-demo-home__eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #bc611e;
}

.admin-demo-home__title {
  margin: 0;
  font-size: 32px;
  color: #24392a;
}

.admin-demo-home__summary {
  margin: 0;
  max-width: 560px;
  color: #516253;
  line-height: 1.6;
}

.admin-demo-home__summary-bar {
  display: grid;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(36, 57, 42, 0.1);
}

.admin-demo-home__summary-line {
  margin: 0;
  color: #24392a;
  font-weight: 600;
}

.admin-demo-home__summary-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.admin-demo-home__summary-pill {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 6px 10px;
  border-radius: 999px;
  background: #eef2ea;
  color: #2f6b3f;
}

.admin-demo-home__grid {
  display: grid;
  gap: 16px;
}

.admin-demo-home__card {
  display: grid;
  gap: 8px;
  padding: 18px 20px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  border-radius: 20px;
  text-decoration: none;
  background: rgba(255, 255, 255, 0.88);
  box-shadow: 0 16px 40px rgba(36, 57, 42, 0.08);
}

.admin-demo-home__card-title {
  color: #24392a;
  font-size: 18px;
}

.admin-demo-home__card-badge {
  justify-self: start;
  padding: 4px 10px;
  border-radius: 999px;
  background: #eef2ea;
  color: #2f6b3f;
  font-size: 12px;
  font-weight: 700;
}

.admin-demo-home__card-phase {
  color: #7b6a54;
  font-size: 13px;
}

.admin-demo-home__card-description {
  color: #5e6f5f;
  line-height: 1.5;
}
</style>
