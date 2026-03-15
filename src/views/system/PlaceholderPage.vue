<template>
  <div class="placeholder-page">
    <div class="placeholder-card">
      <p class="placeholder-eyebrow">{{ eyebrow }}</p>
      <h1 class="placeholder-title">{{ title }}</h1>
      <p class="placeholder-description">{{ description }}</p>

      <div class="placeholder-actions">
        <button type="button" class="placeholder-button placeholder-button-primary" @click="router.push(primaryAction.to)">
          {{ primaryAction.label }}
        </button>
        <button type="button" class="placeholder-button" @click="router.back()">
          返回上一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const title = computed(() => route.meta.title ?? '页面建设中')
const description = computed(
  () => route.meta.description ?? '当前原型已打通访问链路，这里会在后续阶段替换为正式业务页面。'
)
const eyebrow = computed(() => route.meta.eyebrow ?? 'Prototype Placeholder')
const primaryAction = computed(() => route.meta.primaryAction ?? { label: '回到首页', to: '/home' })
</script>

<style scoped>
.placeholder-page {
  min-height: 100vh;
  padding: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(circle at top, rgba(188, 97, 30, 0.12), transparent 45%),
    linear-gradient(180deg, #f6f2ea 0%, #efe7da 100%);
}

.placeholder-card {
  width: min(100%, 420px);
  padding: 32px 24px;
  background: rgba(255, 255, 255, 0.88);
  border: 1px solid rgba(36, 57, 42, 0.08);
  box-shadow: 0 18px 45px rgba(36, 57, 42, 0.12);
  text-align: center;
}

.placeholder-eyebrow {
  margin: 0 0 8px;
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
  color: #bc611e;
}

.placeholder-title {
  margin: 0;
  font-family: serif;
  font-size: 28px;
  color: #24392a;
}

.placeholder-description {
  margin: 16px 0 0;
  font-size: 14px;
  line-height: 1.8;
  color: #5b665f;
}

.placeholder-actions {
  margin-top: 24px;
  display: flex;
  gap: 12px;
  flex-direction: column;
}

.placeholder-button {
  min-height: 44px;
  border: 1px solid rgba(36, 57, 42, 0.18);
  background: transparent;
  color: #24392a;
  font-size: 14px;
}

.placeholder-button-primary {
  border-color: #24392a;
  background: #24392a;
  color: #fff;
}
</style>
