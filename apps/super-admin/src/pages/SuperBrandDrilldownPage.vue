<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { updateBrandCatalogStatus } from '../../../brand-admin/src/pages/brandCatalogFlow'
import { loadSuperBrandDrilldown } from './superBrandDrilldownFlow'

defineOptions({
  name: 'SuperBrandDrilldownPage'
})

const route = useRoute()
const loading = ref(true)
const actionMessage = ref('')
const statusUpdating = ref(false)
const detail = ref<{
  activities: Array<Record<string, unknown>>
  brand: Record<string, unknown> | null
  cards: Array<{ label: string; testId: string; value: number }>
  grants: Array<Record<string, unknown>>
  missing: boolean
}>({
  activities: [],
  brand: null,
  cards: [],
  grants: [],
  missing: false
})

const brandId = computed(() => String(route.params.brandId ?? ''))

onMounted(async () => {
  detail.value = await loadSuperBrandDrilldown({
    brandId: brandId.value
  })
  loading.value = false
})

const updateStatus = async (status: string) => {
  if (!detail.value.brand || statusUpdating.value) {
    return
  }

  statusUpdating.value = true
  actionMessage.value = ''

  try {
    const response = await updateBrandCatalogStatus({
      brandId: String(detail.value.brand.brandId),
      status
    })

    detail.value = {
      ...detail.value,
      brand: response.brand
    }
    actionMessage.value = `品牌状态已更新为 ${response.brand.status}`
  } finally {
    statusUpdating.value = false
  }
}
</script>

<template>
  <section class="super-brand-drilldown">
    <header class="super-brand-drilldown__header">
      <p class="super-brand-drilldown__eyebrow">Super Brand Drilldown</p>
      <template v-if="detail.brand">
        <h1 class="super-brand-drilldown__title">{{ detail.brand.brandName }}</h1>
        <p class="super-brand-drilldown__summary">
          品牌 ID：{{ detail.brand.brandId }} · 状态：{{ detail.brand.status }} · 模板：{{ detail.brand.templateId }}
        </p>
      </template>
      <template v-else>
        <h1 class="super-brand-drilldown__title">品牌详情未找到</h1>
        <p class="super-brand-drilldown__summary">当前品牌暂未接入超管纵深视图。</p>
      </template>
    </header>

    <section v-if="loading" class="super-brand-drilldown__panel">正在加载品牌纵深视图</section>

    <template v-else-if="detail.missing">
      <section class="super-brand-drilldown__panel">没有找到对应品牌，请返回品牌列表重新选择。</section>
    </template>

    <template v-else>
      <div class="super-brand-drilldown__cards">
        <article
          v-for="card in detail.cards"
          :key="card.testId"
          class="super-brand-drilldown__card"
        >
          <span class="super-brand-drilldown__card-label">{{ card.label }}</span>
          <strong :data-testid="card.testId" class="super-brand-drilldown__card-value">{{ card.value }}</strong>
        </article>
      </div>

      <section class="super-brand-drilldown__panel super-brand-drilldown__actions">
        <div>
          <h2 class="super-brand-drilldown__panel-title">品牌动作</h2>
          <p class="super-brand-drilldown__item-meta">超管可直接在这里切换品牌可用状态。</p>
        </div>
        <div class="super-brand-drilldown__action-row">
          <button
            class="super-brand-drilldown__action"
            type="button"
            :disabled="statusUpdating || detail.brand?.status === 'active'"
            @click="updateStatus('active')"
          >
            恢复品牌
          </button>
          <button
            class="super-brand-drilldown__action super-brand-drilldown__action--danger"
            type="button"
            :disabled="statusUpdating || detail.brand?.status === 'suspended'"
            @click="updateStatus('suspended')"
          >
            暂停品牌
          </button>
        </div>
        <p v-if="actionMessage" class="super-brand-drilldown__item-meta">{{ actionMessage }}</p>
      </section>

      <div class="super-brand-drilldown__grid">
        <section class="super-brand-drilldown__panel">
          <h2 class="super-brand-drilldown__panel-title">模板授权</h2>
          <article
            v-for="grant in detail.grants"
            :key="String(grant.templateId)"
            class="super-brand-drilldown__item"
          >
            <p class="super-brand-drilldown__item-title">{{ grant.templateName }}</p>
            <p class="super-brand-drilldown__item-meta">
              模板 ID：{{ grant.templateId }} · 状态：{{ grant.status }}
            </p>
          </article>
        </section>

        <section class="super-brand-drilldown__panel">
          <h2 class="super-brand-drilldown__panel-title">最近动作</h2>
          <article
            v-for="activity in detail.activities"
            :key="String(activity.testId)"
            class="super-brand-drilldown__item"
          >
            <p class="super-brand-drilldown__item-title">{{ activity.title }}</p>
            <p class="super-brand-drilldown__item-meta">{{ activity.detail }}</p>
          </article>
        </section>
      </div>
    </template>
  </section>
</template>

<style scoped>
.super-brand-drilldown {
  display: grid;
  gap: 20px;
}

.super-brand-drilldown__header,
.super-brand-drilldown__cards,
.super-brand-drilldown__grid {
  display: grid;
  gap: 16px;
}

.super-brand-drilldown__eyebrow {
  margin: 0;
  color: #5b7861;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.super-brand-drilldown__title {
  margin: 0;
  color: #24392a;
  font-size: 32px;
}

.super-brand-drilldown__summary,
.super-brand-drilldown__item-meta {
  margin: 0;
  color: #617564;
  line-height: 1.7;
}

.super-brand-drilldown__cards {
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
}

.super-brand-drilldown__grid {
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

.super-brand-drilldown__card,
.super-brand-drilldown__panel {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(36, 57, 42, 0.08);
  background: rgba(255, 255, 255, 0.92);
}

.super-brand-drilldown__card-label {
  color: #617564;
  font-size: 13px;
}

.super-brand-drilldown__card-value,
.super-brand-drilldown__panel-title,
.super-brand-drilldown__item-title {
  color: #24392a;
}

.super-brand-drilldown__card-value {
  font-size: 28px;
}

.super-brand-drilldown__panel-title {
  margin: 0 0 14px;
  font-size: 20px;
}

.super-brand-drilldown__item + .super-brand-drilldown__item {
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid rgba(36, 57, 42, 0.08);
}

.super-brand-drilldown__actions {
  display: grid;
  gap: 14px;
}

.super-brand-drilldown__action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.super-brand-drilldown__action {
  border: none;
  border-radius: 999px;
  padding: 10px 16px;
  color: #fff;
  background: #2f6b3f;
  cursor: pointer;
}

.super-brand-drilldown__action--danger {
  background: #8b4b39;
}

.super-brand-drilldown__action:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.super-brand-drilldown__item-title {
  margin: 0 0 6px;
  font-size: 15px;
}
</style>
