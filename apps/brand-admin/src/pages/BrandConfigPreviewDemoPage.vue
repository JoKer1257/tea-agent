<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'

import BrandConfigPreviewPage from './BrandConfigPreviewPage.vue'
import {
  createPreviewDataSourceOptions,
  createPreviewDemoActorOptions,
  createPreviewRuntimeSourceOptions,
  loadPreviewRuntimeVersionState,
  loadBrandConfigPreviewPageProps
} from './previewRuntimeFlow'
import { createFixtureSelectorOptions } from './previewBrandFixtures'

const fixtureOptions = createFixtureSelectorOptions()
const actorOptions = createPreviewDemoActorOptions()
const dataSourceOptions = createPreviewDataSourceOptions()
const runtimeSourceOptions = createPreviewRuntimeSourceOptions()
const selectedFixtureId = ref<'mountain-mist' | 'tidal-tea'>('mountain-mist')
const selectedDataSourceMode = ref<'runtime' | 'fixture'>('runtime')
const selectedRuntimeSourceMode = ref<'draft' | 'published'>('draft')
const selectedActorMode = ref<'brand_owner' | 'other_brand_member' | 'super_admin' | 'consumer'>(
  'brand_owner'
)
const availableVersions = ref<number[]>([])
const selectedVersion = ref<number>(1)
const responseMode = ref<'success' | 'failure' | 'forbidden' | 'missing'>('success')
const loading = ref(true)
const preview = ref()
const errorState = ref<{
  code: string
  hint?: string
  message: string
} | null>(null)
const request = ref<{
  latencyMs: number
  path: string
  query: {
    brandId: string
    draftVersion: string
    sourceMode?: string
  }
  requestId?: string
  source: string
} | null>(null)
const provider = ref<{
  collection?: string
  documentId?: string
  envId?: string
  provider: string
  sourceLabel: string
  sourceMode: string
} | null>(null)
let latestLoadId = 0

const loadPreview = async () => {
  const loadId = ++latestLoadId
  loading.value = true
  errorState.value = null
  provider.value = null

  try {
    const result = await loadBrandConfigPreviewPageProps({
      actorMode: selectedActorMode.value,
      dataSourceMode: selectedDataSourceMode.value,
      fixtureId: selectedFixtureId.value,
      runtimeSourceMode: selectedRuntimeSourceMode.value,
      responseMode: responseMode.value,
      selectedVersion: selectedVersion.value
    })

    if (loadId !== latestLoadId) {
      return
    }

    preview.value = result.preview
    provider.value = result.provider
    request.value = result.request
  } catch (error) {
    if (loadId !== latestLoadId) {
      return
    }

    preview.value = null
    provider.value = null
    request.value = null
    errorState.value = error as { code: string; hint?: string; message: string }
  }

  if (loadId !== latestLoadId) {
    return
  }

  loading.value = false
}

const loadVersions = async () => {
  const versionState = await loadPreviewRuntimeVersionState({
    fixtureId: selectedFixtureId.value
  })
  const nextVersions =
    selectedRuntimeSourceMode.value === 'published'
      ? versionState.publishedVersions
      : versionState.draftVersions
  availableVersions.value = nextVersions
  selectedVersion.value =
    nextVersions[0] ??
    versionState.latestPublishedVersion ??
    versionState.latestDraftVersion ??
    1
}

watch(selectedFixtureId, async () => {
  await loadVersions()
  await loadPreview()
})

watch(selectedDataSourceMode, async () => {
  await loadPreview()
})

watch(selectedRuntimeSourceMode, async () => {
  await loadVersions()
  await loadPreview()
})

watch(selectedVersion, async () => {
  await loadPreview()
})

watch(selectedActorMode, async () => {
  await loadPreview()
})

watch(responseMode, async (mode) => {
  if (mode === 'failure' || mode === 'forbidden' || mode === 'missing' || !errorState.value) {
    await loadPreview()
  }
})

onMounted(async () => {
  await loadVersions()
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
      <label class="preview-demo-page__selector">
        <span class="preview-demo-page__selector-label">数据来源模式</span>
        <select
          v-model="selectedDataSourceMode"
          data-testid="brand-preview-data-source-select"
          class="preview-demo-page__select"
        >
          <option v-for="option in dataSourceOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
      <label class="preview-demo-page__selector">
        <span class="preview-demo-page__selector-label">运行时来源模式</span>
        <select
          v-model="selectedRuntimeSourceMode"
          data-testid="brand-preview-runtime-source-select"
          class="preview-demo-page__select"
        >
          <option
            v-for="option in runtimeSourceOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
      <label class="preview-demo-page__selector">
        <span class="preview-demo-page__selector-label">版本选择</span>
        <select
          v-model.number="selectedVersion"
          data-testid="brand-preview-version-select"
          class="preview-demo-page__select"
        >
          <option v-for="version in availableVersions" :key="version" :value="version">
            v{{ version }}
          </option>
        </select>
      </label>
      <label class="preview-demo-page__selector">
        <span class="preview-demo-page__selector-label">模拟访问身份</span>
        <select
          v-model="selectedActorMode"
          data-testid="brand-preview-actor-select"
          class="preview-demo-page__select"
        >
          <option v-for="option in actorOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
      <label class="preview-demo-page__selector">
        <span class="preview-demo-page__selector-label">模拟接口结果</span>
        <select
          v-model="responseMode"
          data-testid="brand-preview-response-mode-select"
          class="preview-demo-page__select"
        >
          <option value="success">成功</option>
          <option value="failure">失败</option>
          <option value="forbidden">无权限</option>
          <option value="missing">缺失配置</option>
        </select>
      </label>
    </header>

    <section v-if="loading" class="preview-demo-page__loading">正在载入示例数据</section>

    <section v-else-if="errorState" class="preview-demo-page__error">
      <p class="preview-demo-page__request-eyebrow">Mock API</p>
      <p class="preview-demo-page__error-message">{{ errorState.message }}</p>
      <p class="preview-demo-page__error-code">{{ errorState.code }}</p>
      <p v-if="errorState.hint" class="preview-demo-page__error-hint">{{ errorState.hint }}</p>
      <button
        data-testid="brand-preview-retry-button"
        class="preview-demo-page__retry-button"
        type="button"
        @click="loadPreview"
      >
        重试示例请求
      </button>
    </section>

    <section v-else-if="request" class="preview-demo-page__request">
      <p class="preview-demo-page__request-eyebrow">Mock API</p>
      <p class="preview-demo-page__request-path">{{ request.path }}</p>
      <p class="preview-demo-page__request-query">
        brandId={{ request.query.brandId }} · draftVersion={{ request.query.draftVersion }}
        <template v-if="request.query.sourceMode"> · sourceMode={{ request.query.sourceMode }}</template>
      </p>
      <p v-if="request.requestId" class="preview-demo-page__request-id">requestId={{ request.requestId }}</p>
      <p class="preview-demo-page__request-meta">耗时 {{ request.latencyMs }}ms · {{ request.source }}</p>
    </section>

    <section v-if="provider" class="preview-demo-page__provider">
      <p class="preview-demo-page__request-eyebrow">Provider Status</p>
      <div class="preview-demo-page__provider-row">
        <span class="preview-demo-page__provider-label">数据提供者</span>
        <strong class="preview-demo-page__provider-value">{{ provider.provider }}</strong>
      </div>
      <div class="preview-demo-page__provider-row">
        <span class="preview-demo-page__provider-label">来源模式</span>
        <strong class="preview-demo-page__provider-value">
          {{ provider.sourceLabel }} · {{ provider.sourceMode }}
        </strong>
      </div>
      <div v-if="provider.documentId" class="preview-demo-page__provider-row">
        <span class="preview-demo-page__provider-label">文档标识</span>
        <strong class="preview-demo-page__provider-value">{{ provider.documentId }}</strong>
      </div>
      <div
        v-if="provider.collection || provider.envId"
        class="preview-demo-page__provider-row preview-demo-page__provider-row--stack"
      >
        <span class="preview-demo-page__provider-label">Adapter Meta</span>
        <p v-if="provider.collection" class="preview-demo-page__provider-meta">
          collection={{ provider.collection }}
        </p>
        <p v-if="provider.envId" class="preview-demo-page__provider-meta">env={{ provider.envId }}</p>
      </div>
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
.preview-demo-page__request,
.preview-demo-page__provider,
.preview-demo-page__error {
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
.preview-demo-page__request-query,
.preview-demo-page__request-id,
.preview-demo-page__request-meta {
  margin: 0;
  color: #24392a;
}

.preview-demo-page__provider-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.preview-demo-page__provider-row--stack {
  display: grid;
  justify-content: stretch;
}

.preview-demo-page__provider-label,
.preview-demo-page__provider-meta {
  margin: 0;
  color: #6b756c;
}

.preview-demo-page__provider-value {
  color: #24392a;
}

.preview-demo-page__error-message,
.preview-demo-page__error-code,
.preview-demo-page__error-hint {
  margin: 0;
}

.preview-demo-page__error-message {
  color: #8b2f2f;
  font-weight: 600;
}

.preview-demo-page__error-code {
  color: #7a6a6a;
}

.preview-demo-page__error-hint {
  color: #7a6a6a;
}

.preview-demo-page__retry-button {
  justify-self: start;
  min-height: 40px;
  border: none;
  border-radius: 999px;
  padding: 0 14px;
  background: #24392a;
  color: #fff;
  font-weight: 600;
}
</style>
