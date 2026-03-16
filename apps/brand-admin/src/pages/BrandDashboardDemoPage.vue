<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { loadBrandDashboard } from './brandDashboardFlow'

defineOptions({
  name: 'BrandDashboardDemoPage'
})

const brands = ref<Array<{ brandId: string; brandName: string }>>([])
const cards = ref<Array<{ label: string; testId: string; value: number }>>([])
const selectedBrandId = ref('brand_001')
const totalEvents = ref(0)

const loadDashboard = async (brandId?: string) => {
  const result = await loadBrandDashboard({
    brandId
  })

  brands.value = result.brands
  cards.value = result.cards
  selectedBrandId.value = result.selectedBrandId
  totalEvents.value = result.totalEvents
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
          @click="loadDashboard(brand.brandId)"
        >
          {{ brand.brandName }}
        </button>
      </div>

      <p class="brand-dashboard-demo__total-events" data-testid="brand-dashboard-total-events">
        当前累计原始事件 {{ totalEvents }} 条
      </p>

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

.brand-dashboard-demo__total-events {
  margin: 0;
  color: #5e6f5f;
}

.brand-dashboard-demo__grid {
  display: grid;
  gap: 14px;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}

.brand-dashboard-demo__card {
  display: grid;
  gap: 8px;
  padding: 16px;
  border-radius: 18px;
  background: #fffdf8;
  border: 1px solid rgba(36, 57, 42, 0.08);
}

.brand-dashboard-demo__card-label {
  color: #7b6a54;
  font-size: 13px;
}

.brand-dashboard-demo__card-value {
  color: #24392a;
  font-size: 28px;
}
</style>
