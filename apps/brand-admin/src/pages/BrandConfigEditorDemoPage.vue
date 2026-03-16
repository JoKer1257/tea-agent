<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'

import { evaluateRuntimeConfigPreflight } from '../../../../services/cloud-functions/src/http/runtimeConfigPreflight.js'
import { loadAdminActivityLog } from './adminActivityFlow'
import { getPreviewBrandFixture } from './previewBrandFixtures'
import { loadTemplateGrants } from './templateGrantFlow'
import { createFixtureSelectorOptions } from './previewBrandFixtures'
import {
  createBrandConfigDraftFromFixture,
  loadBrandConfigVersionIntoForm,
  loadBrandConfigVersionState,
  publishBrandConfigDraft,
  rollbackBrandConfigPublishedVersion,
  saveBrandConfigDraft
} from './brandConfigCrudFlow'

defineOptions({
  name: 'BrandConfigEditorDemoPage'
})

type FixtureId = 'mountain-mist' | 'tidal-tea'

const fixtureOptions = createFixtureSelectorOptions()
const selectedFixtureId = ref<FixtureId>('mountain-mist')
const loading = ref(true)
const saving = ref(false)
const publishing = ref(false)
const rollingBack = ref(false)
const loadingHistory = ref(false)
const message = ref('')
const versions = ref<{
  draftVersions: number[]
  latestDraftVersion: number | null
  latestPublishedVersion: number | null
  publishedVersions: number[]
} | null>(null)
const form = ref(
  createBrandConfigDraftFromFixture({
    fixtureId: selectedFixtureId.value
  })
)
const historySourceMode = ref<'draft' | 'published'>('published')
const historyVersion = ref<number | null>(null)
const rollbackVersion = ref<number | null>(null)
const recentActions = ref<
  {
    detail: string
    label: string
    requestId: string
  }[]
>([])
const grants = ref<
  {
    status: string
    templateId: string
    templateName: string
  }[]
>([])

const currentFixtureLabel = computed(
  () => fixtureOptions.find((option) => option.value === selectedFixtureId.value)?.label ?? ''
)
const currentBrandId = computed(() => getPreviewBrandFixture(selectedFixtureId.value).brandId)
const currentTemplateGrant = computed(() =>
  grants.value.find((grant) => grant.templateId === form.value.templateId)
)
const templateStatusTone = computed(() =>
  currentTemplateGrant.value?.status === 'active'
    ? 'brand-config-editor__grant-badge--active'
    : 'brand-config-editor__grant-badge--revoked'
)
const templateStatusLabel = computed(() => {
  if (!currentTemplateGrant.value) {
    return '未授权'
  }

  return currentTemplateGrant.value.status === 'active' ? '已授权' : '已吊销'
})
const templateStatusDescription = computed(() => {
  if (!currentTemplateGrant.value) {
    return '当前模板没有授权记录，保存和发布都会被后端拒绝。'
  }

  return currentTemplateGrant.value.status === 'active'
    ? `当前模板 ${currentTemplateGrant.value.templateName} 可用于保存和发布。`
    : `当前模板 ${currentTemplateGrant.value.templateName} 已被吊销，发布前需要先恢复授权。`
})
const templateGrantBlocked = computed(() => currentTemplateGrant.value?.status !== 'active')
const activityFeed = computed(() =>
  loadAdminActivityLog({
    brandId: currentBrandId.value
  }).items.slice(0, 2)
)
const activeAlternativeTemplateIds = computed(() =>
  grants.value
    .filter(
      (grant) => grant.status === 'active' && grant.templateId !== form.value.templateId
    )
    .map((grant) => grant.templateId)
    .sort((left, right) => left.localeCompare(right))
)
const templateRecommendation = computed(() => {
  if (!templateGrantBlocked.value || activeAlternativeTemplateIds.value.length === 0) {
    return ''
  }

  return `可切换到 ${activeAlternativeTemplateIds.value.join(' / ')} 后再继续保存或发布。`
})
const recommendedTemplateId = computed(() => activeAlternativeTemplateIds.value[0] ?? '')
const preflightState = computed(() =>
  evaluateRuntimeConfigPreflight({
    brandId: currentBrandId.value,
    runtimeConfig: {
      brand: {
        aiName: form.value.aiName,
        aiWelcome: form.value.aiWelcome,
        name: form.value.brandName,
        slogan: form.value.slogan
      },
      modules: ['hero', 'product-grid']
    },
    templateGrantRepository: {
      listTemplateGrants: () => ({
        grants: grants.value
      })
    },
    templateId: form.value.templateId
  })
)

const recordAction = ({
  detail,
  label,
  requestId
}: {
  detail: string
  label: string
  requestId: string
}) => {
  recentActions.value = [
    {
      detail,
      label,
      requestId
    },
    ...recentActions.value
  ].slice(0, 6)
}

const reloadVersions = async () => {
  loading.value = true
  const [versionState, templateGrantState] = await Promise.all([
    loadBrandConfigVersionState({
      fixtureId: selectedFixtureId.value
    }),
    loadTemplateGrants({
      brandId: currentBrandId.value
    })
  ])
  versions.value = versionState.versions
  grants.value = templateGrantState.grants
  form.value = {
    ...createBrandConfigDraftFromFixture({
      fixtureId: selectedFixtureId.value
    }),
    version: versionState.nextDraftVersion
  }
  historySourceMode.value = versionState.versions.publishedVersions.length ? 'published' : 'draft'
  historyVersion.value =
    historySourceMode.value === 'published'
      ? (versionState.versions.publishedVersions[0] ?? null)
      : (versionState.versions.draftVersions[0] ?? null)
  rollbackVersion.value = versionState.versions.publishedVersions[0] ?? null
  loading.value = false
}

const handleSaveDraft = async () => {
  saving.value = true
  const result = await saveBrandConfigDraft({
    fixtureId: selectedFixtureId.value,
    form: form.value
  })
  message.value = `已保存草稿 v${result.result.draftVersion} · requestId=${result.requestId}`
  recordAction({
    detail: `模板 ${form.value.templateId} · 草稿 v${result.result.draftVersion}`,
    label: '保存草稿',
    requestId: result.requestId
  })
  await reloadVersions()
  form.value.version = result.result.draftVersion + 1
  saving.value = false
}

const handlePublishDraft = async () => {
  publishing.value = true
  const result = await publishBrandConfigDraft({
    fixtureId: selectedFixtureId.value,
    version: form.value.version - 1
  })
  message.value = `已发布版本 v${result.result.publishedVersion} · requestId=${result.requestId}`
  recordAction({
    detail: `发布草稿 v${result.result.publishedVersion}`,
    label: '发布配置',
    requestId: result.requestId
  })
  await reloadVersions()
  publishing.value = false
}

const handleLoadHistory = async () => {
  if (historyVersion.value == null) return

  loadingHistory.value = true
  const result = await loadBrandConfigVersionIntoForm({
    fixtureId: selectedFixtureId.value,
    sourceMode: historySourceMode.value,
    version: Number(historyVersion.value)
  })
  form.value = result.form
  message.value = `已载入 ${historySourceMode.value === 'published' ? '发布' : '草稿'} 版本 v${result.form.version} · requestId=${result.requestId}`
  recordAction({
    detail: `${historySourceMode.value === 'published' ? '发布' : '草稿'}版本 v${result.form.version}`,
    label: '载入历史版本',
    requestId: result.requestId
  })
  loadingHistory.value = false
}

const handleRollbackPublished = async () => {
  if (rollbackVersion.value == null) return

  rollingBack.value = true
  const result = await rollbackBrandConfigPublishedVersion({
    fixtureId: selectedFixtureId.value,
    version: Number(rollbackVersion.value)
  })
  message.value = `已回滚发布版本 v${result.result.rolledBackFromVersion} -> v${result.result.publishedVersion} · requestId=${result.requestId}`
  recordAction({
    detail: `v${result.result.rolledBackFromVersion} -> v${result.result.publishedVersion}`,
    label: '发布回滚',
    requestId: result.requestId
  })
  await reloadVersions()
  rollingBack.value = false
}

const applyTemplateRecommendation = () => {
  if (!recommendedTemplateId.value) return

  form.value = {
    ...form.value,
    templateId: recommendedTemplateId.value
  }
  message.value = `已切换到推荐模板 ${recommendedTemplateId.value}，可继续保存或发布。`
  recordAction({
    detail: `切换到模板 ${recommendedTemplateId.value}`,
    label: '应用推荐模板',
    requestId: `req_template_recommend_${currentBrandId.value}_${recommendedTemplateId.value}`
  })
}

watch(historySourceMode, (nextSourceMode) => {
  const currentVersions =
    nextSourceMode === 'published' ? versions.value?.publishedVersions : versions.value?.draftVersions
  historyVersion.value = currentVersions?.[0] ?? null
})

watch(selectedFixtureId, async () => {
  message.value = ''
  recentActions.value = []
  await reloadVersions()
})

onMounted(async () => {
  await reloadVersions()
})
</script>

<template>
  <section class="brand-config-editor">
    <header class="brand-config-editor__header">
      <p class="brand-config-editor__eyebrow">Phase 1 Skeleton</p>
      <h1 class="brand-config-editor__title">品牌配置 CRUD 骨架</h1>
      <p class="brand-config-editor__summary">
        先用同一套 runtime-config contract 打通版本读取、保存草稿和发布动作，后续再替换成真实 CloudBase 后台接口。
      </p>
      <label class="brand-config-editor__selector">
        <span class="brand-config-editor__selector-label">选择品牌</span>
        <select
          v-model="selectedFixtureId"
          data-testid="brand-config-fixture-select"
          class="brand-config-editor__select"
        >
          <option v-for="option in fixtureOptions" :key="option.value" :value="option.value">
            {{ option.label }}
          </option>
        </select>
      </label>
    </header>

    <section v-if="loading" class="brand-config-editor__panel">正在载入版本信息</section>

    <template v-else>
      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">版本状态</p>
        <p class="brand-config-editor__version-line">当前品牌：{{ currentFixtureLabel }}</p>
        <p class="brand-config-editor__version-line">
          最新草稿：v{{ versions?.latestDraftVersion ?? '暂无' }}
        </p>
        <p class="brand-config-editor__version-line">
          最新发布：v{{ versions?.latestPublishedVersion ?? '暂无' }}
        </p>
        <p class="brand-config-editor__version-meta">
          drafts={{ versions?.draftVersions.join(', ') || 'none' }} · published={{
            versions?.publishedVersions.join(', ') || 'none'
          }}
        </p>
      </section>

      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">历史版本回填</p>
        <div class="brand-config-editor__history-grid">
          <label class="brand-config-editor__field">
            <span>来源模式</span>
            <select
              v-model="historySourceMode"
              data-testid="brand-config-history-mode-select"
              class="brand-config-editor__select"
            >
              <option value="published">已发布版本</option>
              <option value="draft">草稿版本</option>
            </select>
          </label>
          <label class="brand-config-editor__field">
            <span>历史版本</span>
            <select
              v-model.number="historyVersion"
              data-testid="brand-config-history-version-select"
              class="brand-config-editor__select"
            >
              <option
                v-for="version in historySourceMode === 'published'
                  ? (versions?.publishedVersions ?? [])
                  : (versions?.draftVersions ?? [])"
                :key="`${historySourceMode}-${version}`"
                :value="version"
              >
                v{{ version }}
              </option>
            </select>
          </label>
        </div>
        <div class="brand-config-editor__actions">
          <button
            data-testid="brand-config-load-history-button"
            class="brand-config-editor__button brand-config-editor__button--secondary"
            type="button"
            :disabled="loadingHistory || historyVersion == null"
            @click="handleLoadHistory"
          >
            {{ loadingHistory ? '载入中...' : '载入历史版本' }}
          </button>
        </div>
      </section>

      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">发布回滚</p>
        <p class="brand-config-editor__version-meta">
          将指定已发布版本复制成新的已发布版本，用于快速回退线上配置。
        </p>
        <label class="brand-config-editor__field">
          <span>目标发布版本</span>
          <select
            v-model.number="rollbackVersion"
            data-testid="brand-config-rollback-version-select"
            class="brand-config-editor__select"
          >
            <option
              v-for="version in versions?.publishedVersions ?? []"
              :key="`rollback-${version}`"
              :value="version"
            >
              v{{ version }}
            </option>
          </select>
        </label>
        <div class="brand-config-editor__actions">
          <button
            data-testid="brand-config-rollback-button"
            class="brand-config-editor__button brand-config-editor__button--secondary"
            type="button"
            :disabled="rollingBack || rollbackVersion == null"
            @click="handleRollbackPublished"
          >
            {{ rollingBack ? '回滚中...' : '回滚该发布版本' }}
          </button>
        </div>
      </section>

      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">模板授权联动</p>
        <div class="brand-config-editor__grant-state">
          <div>
            <p class="brand-config-editor__grant-title">当前模板：{{ form.templateId }}</p>
            <p
              data-testid="brand-config-template-status-description"
              class="brand-config-editor__version-meta"
            >
              {{ templateStatusDescription }}
            </p>
            <p
              v-if="templateRecommendation"
              data-testid="brand-config-template-recommendation"
              class="brand-config-editor__grant-recommendation"
            >
              {{ templateRecommendation }}
            </p>
            <button
              v-if="recommendedTemplateId"
              data-testid="brand-config-apply-template-recommendation"
              class="brand-config-editor__recommendation-action"
              type="button"
              @click="applyTemplateRecommendation"
            >
              立即切换到 {{ recommendedTemplateId }}
            </button>
          </div>
          <span
            :class="['brand-config-editor__grant-badge', templateStatusTone]"
            data-testid="brand-config-template-status-badge"
          >
            {{ templateStatusLabel }}
          </span>
        </div>
      </section>

      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">发布前检查清单</p>
        <p data-testid="brand-config-preflight-status" class="brand-config-editor__version-meta">
          {{
            preflightState.ready
              ? '当前配置已满足发布前检查，可继续发布。'
              : `存在阻塞项 ${preflightState.blockingCount} 个，请先补齐后再发布。`
          }}
        </p>
        <div class="brand-config-editor__preflight-list">
          <article
            v-for="item in preflightState.items"
            :key="item.code"
            :data-testid="`brand-config-preflight-item-${item.code}`"
            class="brand-config-editor__preflight-item"
          >
            <span
              :class="[
                'brand-config-editor__preflight-badge',
                item.passed
                  ? 'brand-config-editor__preflight-badge--pass'
                  : 'brand-config-editor__preflight-badge--block'
              ]"
            >
              {{ item.passed ? '通过' : '待完善' }}
            </span>
            <div class="brand-config-editor__preflight-copy">
              <p class="brand-config-editor__preflight-title">{{ item.label }}</p>
              <p class="brand-config-editor__preflight-detail">{{ item.detail }}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">平台最近记录</p>
        <div class="brand-config-editor__activity-list">
          <article
            v-for="item in activityFeed"
            :key="item.testId"
            :data-testid="item.testId"
            class="brand-config-editor__activity-item"
          >
            <span class="brand-config-editor__activity-badge">{{ item.badge }}</span>
            <div class="brand-config-editor__activity-copy">
              <p class="brand-config-editor__activity-title">{{ item.title }}</p>
              <p class="brand-config-editor__activity-detail">{{ item.detail }}</p>
            </div>
          </article>
        </div>
      </section>

      <section class="brand-config-editor__panel">
        <p class="brand-config-editor__panel-eyebrow">最近操作时间线</p>
        <p class="brand-config-editor__version-meta">
          记录最近几次保存、发布、回填和回滚动作，后续这里会替换成真实审计日志。
        </p>
        <div v-if="recentActions.length" class="brand-config-editor__timeline">
          <article
            v-for="(action, index) in recentActions"
            :key="`${action.requestId}-${index}`"
            :data-testid="`brand-config-timeline-item-${index}`"
            class="brand-config-editor__timeline-item"
          >
            <div class="brand-config-editor__timeline-dot" />
            <div class="brand-config-editor__timeline-body">
              <p class="brand-config-editor__timeline-label">{{ action.label }}</p>
              <p class="brand-config-editor__timeline-detail">{{ action.detail }}</p>
              <p class="brand-config-editor__timeline-request">{{ action.requestId }}</p>
            </div>
          </article>
        </div>
        <p v-else data-testid="brand-config-timeline-empty" class="brand-config-editor__version-meta">
          还没有操作记录，先保存草稿或回填历史版本试试。
        </p>
      </section>

      <section class="brand-config-editor__panel brand-config-editor__panel--form">
        <p class="brand-config-editor__panel-eyebrow">配置表单</p>
        <label class="brand-config-editor__field">
          <span>品牌名称</span>
          <input
            v-model="form.brandName"
            data-testid="brand-config-name-input"
            class="brand-config-editor__input"
            type="text"
          />
        </label>
        <label class="brand-config-editor__field">
          <span>品牌标语</span>
          <input
            v-model="form.slogan"
            data-testid="brand-config-slogan-input"
            class="brand-config-editor__input"
            type="text"
          />
        </label>
        <label class="brand-config-editor__field">
          <span>AI 名称</span>
          <input
            v-model="form.aiName"
            data-testid="brand-config-ai-name-input"
            class="brand-config-editor__input"
            type="text"
          />
        </label>
        <label class="brand-config-editor__field">
          <span>AI 欢迎语</span>
          <textarea
            v-model="form.aiWelcome"
            data-testid="brand-config-ai-welcome-input"
            class="brand-config-editor__textarea"
          />
        </label>
        <label class="brand-config-editor__field">
          <span>模板 ID</span>
          <input
            v-model="form.templateId"
            data-testid="brand-config-template-input"
            class="brand-config-editor__input"
            type="text"
          />
        </label>
        <label class="brand-config-editor__field">
          <span>草稿版本</span>
          <input
            v-model.number="form.version"
            data-testid="brand-config-version-input"
            class="brand-config-editor__input"
            min="1"
            type="number"
          />
        </label>

        <div class="brand-config-editor__actions">
          <button
            data-testid="brand-config-save-button"
            class="brand-config-editor__button"
            type="button"
            :disabled="saving || templateGrantBlocked"
            @click="handleSaveDraft"
          >
            {{ saving ? '保存中...' : '保存草稿' }}
          </button>
          <button
            data-testid="brand-config-publish-button"
            class="brand-config-editor__button brand-config-editor__button--secondary"
            type="button"
            :disabled="publishing || form.version <= 1 || templateGrantBlocked"
            @click="handlePublishDraft"
          >
            {{ publishing ? '发布中...' : '发布上一版草稿' }}
          </button>
        </div>
      </section>

      <section v-if="message" class="brand-config-editor__panel brand-config-editor__panel--message">
        <p class="brand-config-editor__panel-eyebrow">操作结果</p>
        <p data-testid="brand-config-result-message" class="brand-config-editor__message">
          {{ message }}
        </p>
      </section>
    </template>
  </section>
</template>

<style scoped>
.brand-config-editor {
  display: grid;
  gap: 20px;
  min-height: 100vh;
  padding: 24px;
  background:
    radial-gradient(circle at top right, rgba(47, 107, 63, 0.1), transparent 28%),
    linear-gradient(180deg, #f5f1e8 0%, #fcfaf6 100%);
}

.brand-config-editor__header,
.brand-config-editor__panel {
  display: grid;
  gap: 10px;
}

.brand-config-editor__panel {
  padding: 18px;
  border-radius: 20px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  background: rgba(255, 255, 255, 0.86);
}

.brand-config-editor__eyebrow,
.brand-config-editor__panel-eyebrow {
  margin: 0;
  color: #bc611e;
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.brand-config-editor__title {
  margin: 0;
  color: #24392a;
  font-size: 30px;
}

.brand-config-editor__summary,
.brand-config-editor__version-line,
.brand-config-editor__version-meta,
.brand-config-editor__message {
  margin: 0;
  color: #546554;
  line-height: 1.6;
}

.brand-config-editor__selector,
.brand-config-editor__field {
  display: grid;
  gap: 8px;
}

.brand-config-editor__selector-label,
.brand-config-editor__field span {
  color: #425545;
  font-size: 13px;
  font-weight: 600;
}

.brand-config-editor__select,
.brand-config-editor__input,
.brand-config-editor__textarea {
  min-height: 44px;
  border-radius: 14px;
  border: 1px solid rgba(36, 57, 42, 0.14);
  padding: 0 14px;
  background: rgba(255, 255, 255, 0.96);
  color: #24392a;
}

.brand-config-editor__textarea {
  min-height: 104px;
  padding: 12px 14px;
  resize: vertical;
}

.brand-config-editor__actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.brand-config-editor__history-grid {
  display: grid;
  gap: 12px;
}

.brand-config-editor__preflight-list {
  display: grid;
  gap: 10px;
}

.brand-config-editor__preflight-item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  align-items: start;
}

.brand-config-editor__preflight-badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
}

.brand-config-editor__preflight-badge--pass {
  background: #eef2ea;
  color: #2f6b3f;
}

.brand-config-editor__preflight-badge--block {
  background: #fff0eb;
  color: #a74b2a;
}

.brand-config-editor__preflight-copy {
  display: grid;
  gap: 4px;
}

.brand-config-editor__preflight-title,
.brand-config-editor__preflight-detail {
  margin: 0;
}

.brand-config-editor__preflight-title {
  color: #24392a;
  font-weight: 700;
}

.brand-config-editor__preflight-detail {
  color: #5e6f5f;
  line-height: 1.5;
}

.brand-config-editor__button {
  min-height: 44px;
  padding: 0 16px;
  border: none;
  border-radius: 999px;
  background: #2f6b3f;
  color: #fff;
  font-weight: 700;
}

.brand-config-editor__button--secondary {
  background: #d6e2d6;
  color: #294232;
}

.brand-config-editor__grant-state {
  display: flex;
  gap: 12px;
  justify-content: space-between;
  align-items: flex-start;
}

.brand-config-editor__grant-title {
  margin: 0 0 6px;
  color: #24392a;
  font-weight: 700;
}

.brand-config-editor__grant-recommendation {
  margin: 6px 0 0;
  color: #8a5a43;
  line-height: 1.5;
}

.brand-config-editor__recommendation-action {
  margin-top: 10px;
  border: 0;
  border-radius: 999px;
  padding: 8px 14px;
  background: rgba(188, 97, 30, 0.12);
  color: #bc611e;
  font-weight: 600;
}

.brand-config-editor__timeline {
  display: grid;
  gap: 12px;
}

.brand-config-editor__timeline-item {
  display: grid;
  grid-template-columns: 12px 1fr;
  gap: 12px;
  align-items: start;
}

.brand-config-editor__timeline-dot {
  width: 12px;
  height: 12px;
  margin-top: 6px;
  border-radius: 999px;
  background: #bc611e;
  box-shadow: 0 0 0 4px rgba(188, 97, 30, 0.12);
}

.brand-config-editor__timeline-body {
  display: grid;
  gap: 4px;
}

.brand-config-editor__timeline-label {
  margin: 0;
  color: #24392a;
  font-weight: 700;
}

.brand-config-editor__timeline-detail,
.brand-config-editor__timeline-request {
  margin: 0;
  color: #5d6d5e;
  line-height: 1.5;
}

.brand-config-editor__timeline-request {
  font-size: 12px;
}

.brand-config-editor__grant-badge {
  display: inline-flex;
  align-items: center;
  min-height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.brand-config-editor__grant-badge--active {
  background: #eef2ea;
  color: #2f6b3f;
}

.brand-config-editor__grant-badge--revoked {
  background: #fff0eb;
  color: #a74b2a;
}

.brand-config-editor__activity-list {
  display: grid;
  gap: 10px;
}

.brand-config-editor__activity-item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  align-items: start;
}

.brand-config-editor__activity-badge {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
  padding: 0 10px;
  border-radius: 999px;
  background: #fff2e7;
  color: #bc611e;
  font-size: 12px;
  font-weight: 700;
}

.brand-config-editor__activity-copy {
  display: grid;
  gap: 4px;
}

.brand-config-editor__activity-title,
.brand-config-editor__activity-detail {
  margin: 0;
}

.brand-config-editor__activity-title {
  color: #24392a;
  font-weight: 700;
}

.brand-config-editor__activity-detail {
  color: #5d6d5e;
  line-height: 1.5;
}
</style>
