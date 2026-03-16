<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { loadBrandDashboard } from './brandDashboardFlow'

defineOptions({
  name: 'BrandDashboardDemoPage'
})

const brands = ref<Array<{ brandId: string; brandName: string }>>([])
const cards = ref<Array<{ label: string; testId: string; value: number }>>([])
const errorMessage = ref('')
const highlights = ref<Array<{ label: string; detail: string }>>([])
const hasData = ref(false)
const loading = ref(false)
const periodOptions = ref<Array<{ key: string; label: string }>>([])
const rollupStatus = ref<{
  hasRollup: boolean
  lastRunAt: string
  lastRunStatus: string
  latestRollupDate: string
  latestRollupEvents: number
}>({
  hasRollup: false,
  lastRunAt: '--',
  lastRunStatus: 'unknown',
  latestRollupDate: '--',
  latestRollupEvents: 0
})
const selectedBrandId = ref('brand_001')
const selectedPeriod = ref<'day' | '7d' | '30d'>('day')
const totalEvents = ref(0)
const trendSections = ref<
  Array<{
    accent: string
    field: string
    label: string
    maxValue: number
    points: Array<{ label: string; value: number; heightRatio: number }>
  }>
>([])

const loadDashboard = async ({
  brandId,
  period
}: {
  brandId?: string
  period?: 'day' | '7d' | '30d'
} = {}) => {
  loading.value = true
  errorMessage.value = ''

  try {
    const result = await loadBrandDashboard({
      brandId,
      period
    })

    brands.value = result.brands
    cards.value = result.cards
    hasData.value = result.hasData
    highlights.value = result.highlights
    periodOptions.value = result.periodOptions
    rollupStatus.value = result.rollupStatus
    selectedBrandId.value = result.selectedBrandId
    selectedPeriod.value = result.selectedPeriod
    totalEvents.value = result.totalEvents
    trendSections.value = result.trendSections
  } catch {
    hasData.value = false
    errorMessage.value = '看板数据拉取失败，请稍后重试。'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await loadDashboard()
})
</script>

<template>
  <section class="brand-dashboard-demo">
    <header class="brand-dashboard-demo__header">
      <p class="brand-dashboard-demo__eyebrow">Phase 4</p>
      <h1 class="brand-dashboard-demo__title">品牌数据看板 Demo</h1>
      <p class="brand-dashboard-demo__summary">
        先用 KPI 卡片把品牌流量、转化和互动指标收口，后续再扩成完整图表。
      </p>
    </header>

    <section class="brand-dashboard-demo__panel">
      <div class="brand-dashboard-demo__brand-switch">
        <button
          v-for="brand in brands"
          :key="brand.brandId"
          :data-testid="`brand-dashboard-switch-${brand.brandId}`"
          :class="[
            'brand-dashboard-demo__brand-chip',
            { 'brand-dashboard-demo__brand-chip--active': brand.brandId === selectedBrandId }
          ]"
          type="button"
          @click="loadDashboard({ brandId: brand.brandId, period: selectedPeriod })"
        >
          {{ brand.brandName }}
        </button>
      </div>

      <div class="brand-dashboard-demo__period-switch">
        <button
          v-for="option in periodOptions"
          :key="option.key"
          :data-testid="`brand-dashboard-period-${option.key}`"
          :class="[
            'brand-dashboard-demo__period-chip',
            { 'brand-dashboard-demo__period-chip--active': option.key === selectedPeriod }
          ]"
          type="button"
          @click="loadDashboard({ brandId: selectedBrandId, period: option.key })"
        >
          {{ option.label }}
        </button>
      </div>

      <p class="brand-dashboard-demo__total-events" data-testid="brand-dashboard-total-events">
        当前累计原始事件 {{ totalEvents }} 条
      </p>

      <section v-if="loading" class="brand-dashboard-demo__state">
        <p>看板指标加载中…</p>
      </section>

      <section v-else-if="errorMessage" class="brand-dashboard-demo__state brand-dashboard-demo__state--error">
        <p data-testid="brand-dashboard-error">{{ errorMessage }}</p>
      </section>

      <section v-else-if="!hasData" class="brand-dashboard-demo__state">
        <p data-testid="brand-dashboard-empty">当前维度暂无可展示事件，请先完成业务链路埋点。</p>
      </section>

      <template v-else>
        <div class="brand-dashboard-demo__grid">
        <article
          v-for="card in cards"
          :key="card.testId"
          class="brand-dashboard-demo__card"
        >
          <span class="brand-dashboard-demo__card-label">{{ card.label }}</span>
          <strong :data-testid="card.testId" class="brand-dashboard-demo__card-value">
            {{ card.value }}
          </strong>
        </article>
        </div>

        <article class="brand-dashboard-demo__status-card">
          <p class="brand-dashboard-demo__status-title">聚合执行状态</p>
          <p class="brand-dashboard-demo__status-item">
            最近聚合日期：{{ rollupStatus.latestRollupDate }}
            （{{ rollupStatus.latestRollupEvents }} 条）
          </p>
          <p class="brand-dashboard-demo__status-item">
            最近任务状态：{{ rollupStatus.lastRunStatus }} / {{ rollupStatus.lastRunAt }}
          </p>
        </article>

        <div class="brand-dashboard-demo__trend-grid">
        <article
          v-for="section in trendSections"
          :key="section.field"
          class="brand-dashboard-demo__trend-card"
        >
          <div class="brand-dashboard-demo__trend-header">
            <div>
              <p class="brand-dashboard-demo__trend-title">{{ section.label }}</p>
              <p class="brand-dashboard-demo__trend-caption">峰值 {{ section.maxValue }}</p>
            </div>
          </div>

          <div class="brand-dashboard-demo__bars">
            <div
              v-for="point in section.points"
              :key="`${section.field}-${point.label}`"
              class="brand-dashboard-demo__bar-column"
            >
              <span class="brand-dashboard-demo__bar-value">{{ point.value }}</span>
              <div class="brand-dashboard-demo__bar-track">
                <div
                  :class="[
                    'brand-dashboard-demo__bar-fill',
                    `brand-dashboard-demo__bar-fill--${section.accent}`
                  ]"
                  :style="{ height: `${Math.max(point.heightRatio * 100, point.value > 0 ? 14 : 0)}%` }"
                />
              </div>
              <span class="brand-dashboard-demo__bar-label">{{ point.label }}</span>
            </div>
          </div>
        </article>
        </div>

        <div class="brand-dashboard-demo__highlight-grid">
        <article
          v-for="highlight in highlights"
          :key="highlight.label"
          class="brand-dashboard-demo__highlight-card"
        >
          <p class="brand-dashboard-demo__highlight-label">{{ highlight.label }}</p>
          <p class="brand-dashboard-demo__highlight-detail">{{ highlight.detail }}</p>
        </article>
        </div>
      </template>
    </section>
  </section>
</template>

<style scoped>
.brand-dashboard-demo {
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top right, rgba(47, 107, 63, 0.12), transparent 30%),
    linear-gradient(180deg, #f6f2ea 0%, #fdfbf7 100%);
}

.brand-dashboard-demo__header {
  display: grid;
  gap: 10px;
  margin-bottom: 24px;
}

.brand-dashboard-demo__eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #2f6b3f;
}

.brand-dashboard-demo__title {
  margin: 0;
  font-size: 32px;
  color: #24392a;
}

.brand-dashboard-demo__summary {
  margin: 0;
  max-width: 560px;
  color: #516253;
  line-height: 1.6;
}

.brand-dashboard-demo__panel {
  display: grid;
  gap: 16px;
  padding: 20px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.84);
  border: 1px solid rgba(36, 57, 42, 0.1);
}

.brand-dashboard-demo__brand-switch {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.brand-dashboard-demo__period-switch {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.brand-dashboard-demo__brand-chip {
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  background: #f6f2ea;
  color: #4d614f;
}

.brand-dashboard-demo__brand-chip--active {
  background: #24392a;
  color: #fff8ee;
}

.brand-dashboard-demo__period-chip {
  padding: 6px 12px;
  border-radius: 999px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  background: #ffffff;
  color: #4d614f;
}

.brand-dashboard-demo__period-chip--active {
  background: #2f6b3f;
  color: #fffdf8;
}

.brand-dashboard-demo__total-events {
  margin: 0;
  color: #5e6f5f;
}

.brand-dashboard-demo__grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}

.brand-dashboard-demo__trend-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
}

.brand-dashboard-demo__state,
.brand-dashboard-demo__status-card,
.brand-dashboard-demo__card {
  display: grid;
  gap: 8px;
  padding: 16px;
  border-radius: 18px;
  background: #fffdf8;
  border: 1px solid rgba(36, 57, 42, 0.08);
}

.brand-dashboard-demo__state p {
  margin: 0;
  color: #516253;
}

.brand-dashboard-demo__state--error {
  border-color: rgba(142, 45, 45, 0.2);
  background: rgba(255, 241, 241, 0.9);
}

.brand-dashboard-demo__state--error p {
  color: #8e2d2d;
}

.brand-dashboard-demo__card-label {
  color: #7b6a54;
  font-size: 13px;
}

.brand-dashboard-demo__card-value {
  color: #24392a;
  font-size: 28px;
}

.brand-dashboard-demo__status-title {
  margin: 0;
  color: #24392a;
  font-size: 15px;
}

.brand-dashboard-demo__status-item {
  margin: 0;
  color: #4f6252;
  line-height: 1.6;
}

.brand-dashboard-demo__trend-card,
.brand-dashboard-demo__highlight-card {
  display: grid;
  gap: 12px;
  padding: 18px;
  border-radius: 20px;
  background: #fffdf8;
  border: 1px solid rgba(36, 57, 42, 0.08);
}

.brand-dashboard-demo__trend-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
}

.brand-dashboard-demo__trend-title,
.brand-dashboard-demo__highlight-label {
  margin: 0;
  color: #24392a;
  font-size: 15px;
}

.brand-dashboard-demo__trend-caption {
  margin: 4px 0 0;
  color: #7b6a54;
  font-size: 12px;
}

.brand-dashboard-demo__bars {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(40px, 1fr));
  gap: 10px;
  align-items: end;
}

.brand-dashboard-demo__bar-column {
  display: grid;
  gap: 8px;
  justify-items: center;
}

.brand-dashboard-demo__bar-value,
.brand-dashboard-demo__bar-label {
  color: #5e6f5f;
  font-size: 12px;
}

.brand-dashboard-demo__bar-track {
  display: flex;
  align-items: end;
  width: 100%;
  min-height: 108px;
  padding: 8px;
  border-radius: 16px;
  background: #f5efe3;
}

.brand-dashboard-demo__bar-fill {
  width: 100%;
  border-radius: 12px;
  min-height: 0;
}

.brand-dashboard-demo__bar-fill--forest {
  background: linear-gradient(180deg, #6c9568 0%, #24392a 100%);
}

.brand-dashboard-demo__bar-fill--gold {
  background: linear-gradient(180deg, #d9af56 0%, #9f6c18 100%);
}

.brand-dashboard-demo__highlight-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.brand-dashboard-demo__highlight-detail {
  margin: 0;
  color: #5e6f5f;
  line-height: 1.7;
}
</style>
