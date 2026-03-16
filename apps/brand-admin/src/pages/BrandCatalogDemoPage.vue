<script setup lang="ts">
import { onMounted, ref } from 'vue'

import { loadBrandCatalog } from './brandCatalogFlow'

defineOptions({
  name: 'BrandCatalogDemoPage'
})

const loading = ref(true)
const brands = ref<
  {
    brandId: string
    brandName: string
    latestDraftVersion: number | null
    latestPublishedVersion: number | null
    status: string
    templateId: string
  }[]
>([])

onMounted(async () => {
  const result = await loadBrandCatalog()
  brands.value = result.brands
  loading.value = false
})
</script>

<template>
  <section class="brand-catalog-page">
    <header class="brand-catalog-page__header">
      <p class="brand-catalog-page__eyebrow">Phase 1 Skeleton</p>
      <h1 class="brand-catalog-page__title">品牌列表骨架</h1>
      <p class="brand-catalog-page__summary">
        当前先把品牌列表、版本状态和模板归属展示出来，后续再接真实品牌管理后台。
      </p>
    </header>

    <section v-if="loading" class="brand-catalog-page__panel">正在加载品牌列表</section>

    <section v-else class="brand-catalog-page__grid">
      <article
        v-for="brand in brands"
        :key="brand.brandId"
        class="brand-catalog-page__card"
      >
        <p class="brand-catalog-page__badge">{{ brand.status }}</p>
        <h2 class="brand-catalog-page__brand">{{ brand.brandName }}</h2>
        <p class="brand-catalog-page__meta">品牌 ID：{{ brand.brandId }}</p>
        <p class="brand-catalog-page__meta">模板：{{ brand.templateId }}</p>
        <p class="brand-catalog-page__meta">最新草稿 v{{ brand.latestDraftVersion ?? '暂无' }}</p>
        <p class="brand-catalog-page__meta">
          最新发布 v{{ brand.latestPublishedVersion ?? '暂无' }}
        </p>
      </article>
    </section>
  </section>
</template>

<style scoped>
.brand-catalog-page {
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top left, rgba(47, 107, 63, 0.12), transparent 30%),
    linear-gradient(180deg, #f5f1e8 0%, #fcfaf6 100%);
}

.brand-catalog-page__header {
  display: grid;
  gap: 10px;
  margin-bottom: 24px;
}

.brand-catalog-page__eyebrow {
  margin: 0;
  color: #bc611e;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.brand-catalog-page__title {
  margin: 0;
  color: #24392a;
  font-size: 30px;
}

.brand-catalog-page__summary {
  margin: 0;
  max-width: 620px;
  color: #566756;
  line-height: 1.6;
}

.brand-catalog-page__panel,
.brand-catalog-page__card {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  background: rgba(255, 255, 255, 0.88);
}

.brand-catalog-page__grid {
  display: grid;
  gap: 16px;
}

.brand-catalog-page__badge {
  display: inline-flex;
  justify-self: start;
  margin: 0 0 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #eef2ea;
  color: #2f6b3f;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.brand-catalog-page__brand {
  margin: 0 0 8px;
  color: #24392a;
  font-size: 22px;
}

.brand-catalog-page__meta {
  margin: 0;
  color: #5c6d5e;
  line-height: 1.6;
}
</style>
