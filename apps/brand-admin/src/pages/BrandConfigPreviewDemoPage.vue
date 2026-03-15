<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import BrandConfigPreviewPage from './BrandConfigPreviewPage.vue'
import { loadBrandConfigPreviewPageProps } from './previewRuntimeFlow'
import { createFixtureSelectorOptions } from './previewBrandFixtures'

const fixtureOptions = createFixtureSelectorOptions()
const selectedFixtureId = ref<'mountain-mist' | 'tidal-tea'>('mountain-mist')
const loading = ref(true)
const preview = ref()
const request = ref<{
  path: string
  query: {
    brandId: string
    draftVersion: string
  }
} | null>(null)

const loadPreview = async () => {
  loading.value = true

  const result = await loadBrandConfigPreviewPageProps({
    fixtureId: selectedFixtureId.value
  })

  preview.value = result.preview
  request.value = result.request
  loading.value = false
}

watch(selectedFixtureId, async () => {
  await loadPreview()
})

onMounted(async () => {
  await loadPreview()
})
</script>

<template>
  <section class="preview-demo-page">
    <header class="preview-demo-page__header">
      <p class="preview-demo-page__eyebrow">Brand Admin Demo</p>
      <h1 class="preview-demo-page__title">品牌预览 Demo</h1>
      <label class="preview-demo-page__selector">
        <span class="preview-demo-page__selector-label">切换示例品牌</span>
        <select
          v-model="selectedFixtureId"
          data-testid="brand-preview-fixture-select"
          class="preview-demo-page__select"
        >
          <option v-for="option in fixtureOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
    </header>

    <section v-if="loading" class="preview-demo-page__loading">正在载入示例数据</section>

    <section v-else-if="request" class="preview-demo-page__request">
      <p class="preview-demo-page__request-eyebrow">Mock API</p>
      <p class="preview-demo-page__request-path">{{ request.path }}</p>
      <p class="preview-demo-page__request-query">
        brandId={{ request.query.brandId }} · draftVersion={{ request.query.draftVersion }}
      </p>
    </section>

    <BrandConfigPreviewPage v-if="preview" :preview="preview" />
  </section>
</template>

<style scoped>
.preview-demo-page {
  display: grid;
  gap: 24px;
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(47, 107, 63, 0.14), transparent 32%),
    linear-gradient(180deg, #f6f2ea 0%, #fdfbf7 100%);
}

.preview-demo-page__header {
  display: grid;
  gap: 8px;
}

.preview-demo-page__eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #bc611e;
}

.preview-demo-page__title {
  margin: 0;
  color: #24392a;
  font-size: 32px;
}

.preview-demo-page__selector {
  display: grid;
  gap: 8px;
  max-width: 320px;
}

.preview-demo-page__selector-label {
  color: #5e6f5f;
  font-size: 13px;
  font-weight: 600;
}

.preview-demo-page__select {
  min-height: 44px;
  border: 1px solid rgba(36, 57, 42, 0.16);
  border-radius: 14px;
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.88);
  color: #24392a;
  font-size: 15px;
}

.preview-demo-page__loading,
.preview-demo-page__request {
  display: grid;
  gap: 6px;
  padding: 16px 18px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.82);
}

.preview-demo-page__loading {
  color: #516253;
}

.preview-demo-page__request-eyebrow {
  margin: 0;
  color: #bc611e;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.preview-demo-page__request-path,
.preview-demo-page__request-query {
  margin: 0;
  color: #24392a;
}
</style>
