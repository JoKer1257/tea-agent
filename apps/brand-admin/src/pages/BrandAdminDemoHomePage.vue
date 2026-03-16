<script setup lang="ts">
import { onMounted, ref } from 'vue'

import {
  createAdminActivityLog,
  createAdminDemoSummary,
  createAdminReleaseSnapshot,
  createBrandAdminDemoLinks
} from './adminDemoSummary'
import { loadLiveAdminActivityLog } from './adminActivityFlow'

defineOptions({
  name: 'BrandAdminDemoHomePage'
})

const demoLinks = createBrandAdminDemoLinks()
const summary = createAdminDemoSummary(demoLinks)
const releaseSnapshot = createAdminReleaseSnapshot()
const activityLog = ref(createAdminActivityLog())

onMounted(async () => {
  const result = await loadLiveAdminActivityLog()
  activityLog.value = result.items
})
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
      <section class="admin-demo-home__summary-bar">
        <p class="admin-demo-home__summary-line">发布状态摘要</p>
        <div class="admin-demo-home__summary-stats">
          <span class="admin-demo-home__summary-pill">
            活跃品牌
            <strong data-testid="brand-admin-release-active-brands">{{
              releaseSnapshot.activeBrandCount
            }}</strong>
          </span>
          <span class="admin-demo-home__summary-pill">
            已发布品牌
            <strong data-testid="brand-admin-release-published-brands">{{
              releaseSnapshot.brandsWithPublishedConfig
            }}</strong>
          </span>
          <span class="admin-demo-home__summary-pill">
            可回滚
            <strong data-testid="brand-admin-release-rollback-ready">{{
              releaseSnapshot.rollbackReadyCount
            }}</strong>
          </span>
          <span class="admin-demo-home__summary-pill">
            已吊销模板
            <strong data-testid="brand-admin-release-revoked-grants">{{
              releaseSnapshot.revokedTemplateGrantCount
            }}</strong>
          </span>
        </div>
      </section>
      <section class="admin-demo-home__summary-bar">
        <p class="admin-demo-home__summary-line">最近操作</p>
        <div class="admin-demo-home__activity-list">
          <article
            v-for="item in activityLog"
            :key="item.testId"
            :data-testid="item.testId"
            class="admin-demo-home__activity-item"
          >
            <span class="admin-demo-home__activity-badge">{{ item.badge }}</span>
            <div class="admin-demo-home__activity-copy">
              <strong class="admin-demo-home__activity-title">{{ item.title }}</strong>
              <p class="admin-demo-home__activity-detail">
                {{ item.brandName }} · {{ item.detail }}
              </p>
            </div>
          </article>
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

.admin-demo-home__activity-list {
  display: grid;
  gap: 10px;
}

.admin-demo-home__activity-item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  align-items: start;
}

.admin-demo-home__activity-badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #fff2e7;
  color: #bc611e;
  font-size: 12px;
  font-weight: 700;
}

.admin-demo-home__activity-copy {
  display: grid;
  gap: 4px;
}

.admin-demo-home__activity-title {
  color: #24392a;
}

.admin-demo-home__activity-detail {
  margin: 0;
  color: #5e6f5f;
  line-height: 1.5;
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
