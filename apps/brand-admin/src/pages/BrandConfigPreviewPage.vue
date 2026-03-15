<script setup lang="ts">
interface PreviewSummary {
  brandName?: string
  draftVersion: number
  moduleCountLabel?: string
  modules: string[]
  slogan?: string
  templateId: string
  themeTokenCount?: number
}

defineProps<{
  preview: PreviewSummary
}>()
</script>

<template>
  <section class="preview-page">
    <header class="preview-page__header">
      <p class="preview-page__eyebrow">Runtime Preview</p>
      <h2 class="preview-page__title">运行时预览</h2>
      <p v-if="preview.brandName" class="preview-page__brand">{{ preview.brandName }}</p>
      <p class="preview-page__meta">草稿版本 {{ preview.draftVersion }}</p>
      <p v-if="preview.slogan" class="preview-page__slogan">{{ preview.slogan }}</p>
    </header>

    <article class="preview-page__panel">
      <div class="preview-page__row">
        <span class="preview-page__label">模板</span>
        <strong class="preview-page__value">{{ preview.templateId }}</strong>
      </div>

      <div class="preview-page__row preview-page__row--stack">
        <span class="preview-page__label">已启用模块</span>
        <p v-if="preview.moduleCountLabel" class="preview-page__helper">
          {{ preview.moduleCountLabel }}
        </p>
        <ul class="preview-page__chips">
          <li
            v-for="moduleName in preview.modules"
            :key="moduleName"
            class="preview-page__chip"
          >
            {{ moduleName }}
          </li>
        </ul>
      </div>

      <div v-if="typeof preview.themeTokenCount === 'number'" class="preview-page__row">
        <span class="preview-page__label">主题变量</span>
        <strong class="preview-page__value">{{ preview.themeTokenCount }} 个主题变量</strong>
      </div>
    </article>
  </section>
</template>

<style scoped>
.preview-page {
  display: grid;
  gap: 20px;
}

.preview-page__header {
  display: grid;
  gap: 6px;
}

.preview-page__eyebrow {
  margin: 0;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #bc611e;
}

.preview-page__title {
  margin: 0;
  font-size: 24px;
  color: #24392a;
}

.preview-page__meta {
  margin: 0;
  color: #6b756c;
}

.preview-page__brand {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #24392a;
}

.preview-page__slogan {
  margin: 0;
  color: #6b756c;
}

.preview-page__panel {
  display: grid;
  gap: 16px;
  padding: 20px;
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.8);
  box-shadow: 0 18px 40px rgba(36, 57, 42, 0.08);
}

.preview-page__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.preview-page__row--stack {
  display: grid;
  justify-content: stretch;
}

.preview-page__label {
  color: #6b756c;
}

.preview-page__helper {
  margin: 0 0 8px;
  color: #8b948d;
}

.preview-page__value {
  color: #24392a;
}

.preview-page__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.preview-page__chip {
  padding: 8px 12px;
  border-radius: 999px;
  background: #eef2ea;
  color: #24392a;
}
</style>
