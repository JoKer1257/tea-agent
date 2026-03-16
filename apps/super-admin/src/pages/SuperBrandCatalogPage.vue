<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { createSuperBrandDrilldownPath } from '../router/superRoutes'
import { loadSuperBrandCatalog } from './superBrandCatalogFlow'

defineOptions({
  name: 'SuperBrandCatalogPage'
})

const route = useRoute()
const cards = ref<Array<{ label: string; testId: string; value: number }>>([])
const brands = ref<
  Array<{
    brandId: string
    brandName: string
    latestDraftVersion: number | null
    latestPublishedVersion: number | null
    status: string
    templateId: string
  }>
>([])
const loading = ref(true)
const selectedBrandId = computed(() => String(route.params.brandId ?? ''))

onMounted(async () => {
  const result = await loadSuperBrandCatalog()
  cards.value = result.cards
  brands.value = result.brands
  loading.value = false
})
</script>

<template>
  <section class="super-brand-catalog">
    <header class="super-brand-catalog__header">
      <p class="super-brand-catalog__eyebrow">Super Brand Ops</p>
      <h1 class="super-brand-catalog__title">品牌管理第一页</h1>
      <p class="super-brand-catalog__summary">
        先把超管最常看的品牌总览、发布状态和模板归属收进一页，后面再继续补成员、审计和配置治理。
      </p>
    </header>

    <div class="super-brand-catalog__cards">
      <article
        v-for="card in cards"
        :key="card.testId"
        class="super-brand-catalog__card"
      >
        <span class="super-brand-catalog__card-label">{{ card.label }}</span>
        <strong :data-testid="card.testId" class="super-brand-catalog__card-value">{{ card.value }}</strong>
      </article>
    </div>

    <section v-if="loading" class="super-brand-catalog__panel">正在加载品牌管理视图</section>

    <section v-else class="super-brand-catalog__list">
      <article
        v-for="brand in brands"
        :key="brand.brandId"
        class="super-brand-catalog__row"
        :class="{ 'super-brand-catalog__row--selected': selectedBrandId === brand.brandId }"
      >
        <div class="super-brand-catalog__row-main">
          <p class="super-brand-catalog__status">{{ brand.status }}</p>
          <h2 class="super-brand-catalog__brand-name">{{ brand.brandName }}</h2>
          <p class="super-brand-catalog__meta">品牌 ID：{{ brand.brandId }}</p>
          <p class="super-brand-catalog__meta">模板：{{ brand.templateId }}</p>
          <p class="super-brand-catalog__meta">最新草稿 v{{ brand.latestDraftVersion ?? '暂无' }}</p>
          <p class="super-brand-catalog__meta">最新发布 v{{ brand.latestPublishedVersion ?? '暂无' }}</p>
        </div>
        <a class="super-brand-catalog__link" :href="createSuperBrandDrilldownPath(brand.brandId)">
          查看品牌
        </a>
      </article>
    </section>
  </section>
</template>

<style scoped>
.super-brand-catalog {
  display: grid;
  gap: 20px;
}

.super-brand-catalog__header {
  display: grid;
  gap: 8px;
}

.super-brand-catalog__eyebrow {
  margin: 0;
  color: #5b7861;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.super-brand-catalog__title {
  margin: 0;
  color: #24392a;
  font-size: 32px;
}

.super-brand-catalog__summary {
  margin: 0;
  max-width: 720px;
  color: #526655;
  line-height: 1.7;
}

.super-brand-catalog__cards,
.super-brand-catalog__list {
  display: grid;
  gap: 16px;
}

.super-brand-catalog__cards {
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.super-brand-catalog__card,
.super-brand-catalog__panel,
.super-brand-catalog__row {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(36, 57, 42, 0.08);
  background: rgba(255, 255, 255, 0.9);
}

.super-brand-catalog__row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.super-brand-catalog__row--selected {
  border-color: rgba(47, 107, 63, 0.35);
  box-shadow: 0 12px 30px rgba(36, 57, 42, 0.08);
}

.super-brand-catalog__card-label,
.super-brand-catalog__meta,
.super-brand-catalog__status {
  color: #617564;
  font-size: 13px;
}

.super-brand-catalog__card-value,
.super-brand-catalog__brand-name {
  color: #24392a;
}

.super-brand-catalog__card-value {
  font-size: 28px;
}

.super-brand-catalog__brand-name {
  margin: 4px 0 10px;
  font-size: 24px;
}

.super-brand-catalog__meta {
  margin: 0;
  line-height: 1.7;
}

.super-brand-catalog__status {
  margin: 0;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.super-brand-catalog__link {
  align-self: center;
  padding: 10px 14px;
  border-radius: 999px;
  color: #2f6b3f;
  text-decoration: none;
  background: #eef2ea;
  white-space: nowrap;
}
</style>
