<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { loadSuperPlatformBrandComparison } from './superPlatformDashboardFlow'

defineOptions({
  name: 'SuperPlatformBrandsComparisonPage'
})

const errorMessage = ref('')
const loading = ref(true)
const rows = ref<
  Array<{
    aiChatCount7d: number
    brandId: string
    latestDate: string
    pv7d: number
    totalEvents: number
    totalEvents7d: number
    uv7d: number
  }>
>([])
const schedulerSummary = ref<{
  lagDays: number
  lastRunAt: string
  lastRunStatus: string
  pendingDatesCount: number
}>({
  lagDays: 0,
  lastRunAt: '--',
  lastRunStatus: 'unknown',
  pendingDatesCount: 0
})

onMounted(async () => {
  try {
    const result = await loadSuperPlatformBrandComparison()
    rows.value = result.rows
    schedulerSummary.value = {
      lagDays: result.schedulerSummary.lagDays,
      lastRunAt: result.schedulerSummary.lastRunAt,
      lastRunStatus: result.schedulerSummary.lastRunStatus,
      pendingDatesCount: result.schedulerSummary.pendingDatesCount
    }
  } catch {
    errorMessage.value = '品牌横向对比加载失败，请稍后重试。'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <section class="super-platform-brands">
    <header class="super-platform-brands__header">
      <p class="super-platform-brands__eyebrow">Platform Comparison</p>
      <h1 class="super-platform-brands__title">品牌横向对比</h1>
      <p class="super-platform-brands__summary">
        基于真实聚合合同输出最近 7 日活跃榜，辅助超管判断品牌运营热度和 AI 使用强度。
      </p>
    </header>

    <section v-if="loading" class="super-platform-brands__panel">
      品牌对比数据加载中…
    </section>

    <section v-else-if="errorMessage" class="super-platform-brands__panel super-platform-brands__panel--error">
      <p data-testid="super-platform-brands-error">{{ errorMessage }}</p>
    </section>

    <section v-else-if="rows.length === 0" class="super-platform-brands__panel">
      <p data-testid="super-platform-brands-empty">暂无可对比品牌数据，请先完成聚合任务。</p>
    </section>

    <template v-else>
      <article class="super-platform-brands__panel">
        <p class="super-platform-brands__meta">
          最近聚合状态：{{ schedulerSummary.lastRunStatus }} / {{ schedulerSummary.lastRunAt }}
        </p>
        <p class="super-platform-brands__meta">
          滞后天数 {{ schedulerSummary.lagDays }}，待补日期 {{ schedulerSummary.pendingDatesCount }} 个
        </p>
      </article>

      <section class="super-platform-brands__list">
        <article
          v-for="row in rows"
          :key="row.brandId"
          class="super-platform-brands__row"
        >
          <div>
            <p class="super-platform-brands__brand-id">{{ row.brandId }}</p>
            <p class="super-platform-brands__meta">最近活跃日期 {{ row.latestDate }}</p>
          </div>
          <div class="super-platform-brands__metrics">
            <p class="super-platform-brands__metric">总事件 {{ row.totalEvents }}</p>
            <p class="super-platform-brands__metric">7 日事件 {{ row.totalEvents7d }}</p>
            <p class="super-platform-brands__metric">7 日 PV {{ row.pv7d }}</p>
            <p class="super-platform-brands__metric">7 日 UV {{ row.uv7d }}</p>
            <p class="super-platform-brands__metric">7 日 AI {{ row.aiChatCount7d }}</p>
          </div>
        </article>
      </section>
    </template>
  </section>
</template>

<style scoped>
.super-platform-brands {
  display: grid;
  gap: 20px;
}

.super-platform-brands__header {
  display: grid;
  gap: 8px;
}

.super-platform-brands__eyebrow {
  margin: 0;
  color: #5b7861;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.super-platform-brands__title {
  margin: 0;
  color: #24392a;
  font-size: 32px;
}

.super-platform-brands__summary,
.super-platform-brands__meta {
  margin: 0;
  color: #526655;
  line-height: 1.7;
}

.super-platform-brands__panel,
.super-platform-brands__row {
  display: grid;
  gap: 10px;
  padding: 18px;
  border-radius: 20px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(36, 57, 42, 0.08);
}

.super-platform-brands__panel--error {
  border-color: rgba(142, 45, 45, 0.2);
  background: rgba(255, 241, 241, 0.9);
}

.super-platform-brands__list {
  display: grid;
  gap: 14px;
}

.super-platform-brands__row {
  grid-template-columns: 220px 1fr;
  align-items: center;
}

.super-platform-brands__brand-id {
  margin: 0 0 4px;
  color: #24392a;
  font-size: 16px;
  font-weight: 600;
}

.super-platform-brands__metrics {
  display: grid;
  gap: 8px;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}

.super-platform-brands__metric {
  margin: 0;
  color: #3f5242;
  padding: 8px 12px;
  border-radius: 12px;
  background: #f6f2ea;
}
</style>
