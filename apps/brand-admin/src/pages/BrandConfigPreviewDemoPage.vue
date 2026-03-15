<script setup lang="ts">
import BrandConfigPreviewPage from './BrandConfigPreviewPage.vue'
import { createBrandConfigPreviewPageProps } from './previewRuntimeFlow'

const { preview } = createBrandConfigPreviewPageProps({
  brandId: 'brand_001',
  brandName: '山雾茶社',
  draftVersion: 7,
  slogan: '春山新芽，慢火出香',
  templateId: 'classic-landing'
})
</script>

<template>
  <section class="preview-demo-page">
    <header class="preview-demo-page__header">
      <p class="preview-demo-page__eyebrow">Brand Admin Demo</p>
      <h1 class="preview-demo-page__title">品牌预览 Demo</h1>
    </header>

    <BrandConfigPreviewPage :preview="preview" />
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
</style>
