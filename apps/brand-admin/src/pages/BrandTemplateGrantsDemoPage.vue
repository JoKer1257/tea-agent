<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { loadTemplateGrants, updateTemplateGrantStatus } from './templateGrantFlow'

defineOptions({
  name: 'BrandTemplateGrantsDemoPage'
})

const brandOptions = [
  {
    label: '山雾茶社',
    value: 'brand_001'
  },
  {
    label: '潮汐茶铺',
    value: 'brand_002'
  }
]

const selectedBrandId = ref('brand_001')
const grants = ref<
  {
    status: string
    templateId: string
    templateName: string
  }[]
>([])
const loading = ref(true)
const message = ref('')

const selectedBrandLabel = computed(
  () => brandOptions.find((option) => option.value === selectedBrandId.value)?.label ?? ''
)
const revokedGrants = computed(() => grants.value.filter((grant) => grant.status === 'revoked'))
const activeGrantCount = computed(() => grants.value.filter((grant) => grant.status === 'active').length)

const reload = async () => {
  loading.value = true
  const result = await loadTemplateGrants({
    brandId: selectedBrandId.value
  })
  grants.value = result.grants
  loading.value = false
}

const handleToggle = async (grant: { status: string; templateId: string }) => {
  const nextStatus = grant.status === 'active' ? 'revoked' : 'active'
  const result = await updateTemplateGrantStatus({
    brandId: selectedBrandId.value,
    status: nextStatus,
    templateId: grant.templateId
  })

  message.value = `模板授权已更新 · ${result.grant.templateId} -> ${result.grant.status}`
  await reload()
}

watch(selectedBrandId, async () => {
  await reload()
})

onMounted(async () => {
  await reload()
})
</script>

<template>
  <section class="template-grants-page">
    <header class="template-grants-page__header">
      <p class="template-grants-page__eyebrow">Phase 1 Skeleton</p>
      <h1 class="template-grants-page__title">模板授权骨架</h1>
      <p class="template-grants-page__summary">
        当前先把品牌可用模板、已吊销模板和授权状态展示出来，后续再接真实模板授权管理。
      </p>
      <label class="template-grants-page__selector">
        <span>选择品牌</span>
        <select v-model="selectedBrandId" class="template-grants-page__select">
          <option v-for="option in brandOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
    </header>

    <section v-if="loading" class="template-grants-page__panel">正在加载模板授权</section>

    <section v-else class="template-grants-page__grid">
      <section class="template-grants-page__panel template-grants-page__panel--impact">
        <p class="template-grants-page__impact-title">发布影响提示</p>
        <p class="template-grants-page__meta">
          当前品牌共有 {{ activeGrantCount }} 个可用模板，已吊销模板 {{ revokedGrants.length }} 个。
        </p>
        <p class="template-grants-page__meta">
          后续使用这些模板发布会被拦截，建议先恢复授权或切换到其他模板。
        </p>
        <div v-if="revokedGrants.length" class="template-grants-page__impact-list">
          <article
            v-for="grant in revokedGrants"
            :key="grant.templateId"
            :data-testid="`template-grant-impact-${grant.templateId}`"
            class="template-grants-page__impact-item"
          >
            <strong class="template-grants-page__impact-name">{{ grant.templateName }}</strong>
            <span class="template-grants-page__impact-detail">
              模板 ID：{{ grant.templateId }} · 当前为吊销状态
            </span>
          </article>
        </div>
      </section>
      <section v-if="message" class="template-grants-page__panel template-grants-page__panel--message">
        <p data-testid="template-grant-result-message" class="template-grants-page__meta">{{ message }}</p>
      </section>
      <article
        v-for="grant in grants"
        :key="grant.templateId"
        class="template-grants-page__card"
      >
        <p class="template-grants-page__badge">{{ grant.status }}</p>
        <h2 class="template-grants-page__name">{{ grant.templateName }}</h2>
        <p class="template-grants-page__meta">品牌：{{ selectedBrandLabel }}</p>
        <p class="template-grants-page__meta">模板 ID：{{ grant.templateId }}</p>
        <button
          :data-testid="`template-grant-toggle-${grant.templateId}`"
          class="template-grants-page__action"
          type="button"
          @click="handleToggle(grant)"
        >
          {{ grant.status === 'active' ? '吊销授权' : '恢复授权' }}
        </button>
      </article>
    </section>
  </section>
</template>

<style scoped>
.template-grants-page {
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top right, rgba(188, 97, 30, 0.12), transparent 30%),
    linear-gradient(180deg, #f6f2ea 0%, #fdfbf7 100%);
}

.template-grants-page__header {
  display: grid;
  gap: 10px;
  margin-bottom: 24px;
}

.template-grants-page__eyebrow {
  margin: 0;
  color: #bc611e;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.template-grants-page__title {
  margin: 0;
  color: #24392a;
  font-size: 30px;
}

.template-grants-page__summary {
  margin: 0;
  max-width: 620px;
  color: #586958;
  line-height: 1.6;
}

.template-grants-page__selector {
  display: grid;
  gap: 6px;
  max-width: 240px;
}

.template-grants-page__select {
  padding: 10px 12px;
  border: 1px solid rgba(36, 57, 42, 0.14);
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.92);
}

.template-grants-page__panel,
.template-grants-page__card {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  background: rgba(255, 255, 255, 0.88);
}

.template-grants-page__panel--message {
  margin-bottom: 16px;
}

.template-grants-page__panel--impact {
  gap: 8px;
}

.template-grants-page__grid {
  display: grid;
  gap: 16px;
}

.template-grants-page__impact-title {
  margin: 0;
  color: #24392a;
  font-size: 18px;
  font-weight: 700;
}

.template-grants-page__impact-list {
  display: grid;
  gap: 10px;
  margin-top: 4px;
}

.template-grants-page__impact-item {
  display: grid;
  gap: 4px;
  padding: 12px 14px;
  border-radius: 16px;
  background: #fff7f2;
  border: 1px solid rgba(188, 97, 30, 0.16);
}

.template-grants-page__impact-name {
  color: #24392a;
}

.template-grants-page__impact-detail {
  color: #80543f;
  font-size: 12px;
}

.template-grants-page__badge {
  display: inline-flex;
  justify-self: start;
  margin: 0 0 10px;
  padding: 4px 10px;
  border-radius: 999px;
  background: #fff2e7;
  color: #bc611e;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.template-grants-page__name {
  margin: 0 0 8px;
  color: #24392a;
  font-size: 22px;
}

.template-grants-page__meta {
  margin: 0;
  color: #5c6d5e;
  line-height: 1.6;
}

.template-grants-page__action {
  margin-top: 14px;
  justify-self: start;
  padding: 10px 14px;
  border: 1px solid rgba(36, 57, 42, 0.14);
  border-radius: 999px;
  background: #fff;
  color: #24392a;
  font-size: 12px;
  font-weight: 700;
}
</style>
