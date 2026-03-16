<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { loadSuperPlatformDashboard } from './superPlatformDashboardFlow'

defineOptions({
  name: 'SuperPlatformDashboardPage'
})

const alerts = ref<Array<{ label: string; detail: string }>>([])
const cards = ref<Array<{ label: string; testId: string; value: number }>>([])
const topBrands = ref<Array<{ brandId: string; latestDate: string; totalEvents: number }>>([])

onMounted(async () => {
  const result = await loadSuperPlatformDashboard()
  alerts.value = result.alerts
  cards.value = result.cards
  topBrands.value = result.topBrands
})
</script>

<template>
  <section class="super-platform-dashboard">
    <header class="super-platform-dashboard__header">
      <p class="super-platform-dashboard__eyebrow">Platform Overview</p>
      <h1 class="super-platform-dashboard__title">平台汇总看板</h1>
      <p class="super-platform-dashboard__summary">
        先收口平台级品牌覆盖、事件量和头部品牌活跃度，为后续超管品牌横向对比打底。
      </p>
    </header>

    <div class="super-platform-dashboard__grid">
      <article
        v-for="card in cards"
        :key="card.testId"
        class="super-platform-dashboard__card"
      >
        <span class="super-platform-dashboard__card-label">{{ card.label }}</span>
        <strong :data-testid="card.testId" class="super-platform-dashboard__card-value">
          {{ card.value }}
        </strong>
      </article>
    </div>

    <div class="super-platform-dashboard__section-grid">
      <article class="super-platform-dashboard__panel">
        <h2 class="super-platform-dashboard__panel-title">平台摘要</h2>
        <div class="super-platform-dashboard__alerts">
          <div
            v-for="alert in alerts"
            :key="alert.label"
            class="super-platform-dashboard__alert"
          >
            <p class="super-platform-dashboard__alert-label">{{ alert.label }}</p>
            <p class="super-platform-dashboard__alert-detail">{{ alert.detail }}</p>
          </div>
        </div>
      </article>

      <article class="super-platform-dashboard__panel">
        <h2 class="super-platform-dashboard__panel-title">头部品牌活跃度</h2>
        <div class="super-platform-dashboard__top-brands">
          <div
            v-for="brand in topBrands"
            :key="brand.brandId"
            class="super-platform-dashboard__brand-row"
          >
            <div>
              <p class="super-platform-dashboard__brand-id">{{ brand.brandId }}</p>
              <p class="super-platform-dashboard__brand-date">最近活跃日期 {{ brand.latestDate }}</p>
            </div>
            <strong class="super-platform-dashboard__brand-events">{{ brand.totalEvents }} 条</strong>
          </div>
        </div>
      </article>
    </div>
  </section>
</template>

<style scoped>
.super-platform-dashboard {
  display: grid;
  gap: 20px;
}

.super-platform-dashboard__header {
  display: grid;
  gap: 8px;
}

.super-platform-dashboard__eyebrow {
  margin: 0;
  color: #5b7861;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.super-platform-dashboard__title {
  margin: 0;
  color: #24392a;
  font-size: 32px;
}

.super-platform-dashboard__summary {
  margin: 0;
  max-width: 620px;
  color: #526655;
  line-height: 1.7;
}

.super-platform-dashboard__grid,
.super-platform-dashboard__section-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.super-platform-dashboard__card,
.super-platform-dashboard__panel {
  display: grid;
  gap: 10px;
  padding: 18px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(36, 57, 42, 0.08);
}

.super-platform-dashboard__card-label,
.super-platform-dashboard__panel-title,
.super-platform-dashboard__alert-label,
.super-platform-dashboard__brand-date {
  color: #617564;
  font-size: 13px;
}

.super-platform-dashboard__card-value,
.super-platform-dashboard__brand-events {
  color: #24392a;
  font-size: 28px;
}

.super-platform-dashboard__alerts,
.super-platform-dashboard__top-brands {
  display: grid;
  gap: 12px;
}

.super-platform-dashboard__alert,
.super-platform-dashboard__brand-row {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 0;
  border-top: 1px solid rgba(36, 57, 42, 0.08);
}

.super-platform-dashboard__brand-id {
  margin: 0 0 4px;
  color: #24392a;
  font-size: 15px;
}

.super-platform-dashboard__alert-detail {
  margin: 0;
  color: #4f6252;
  line-height: 1.7;
}
</style>
