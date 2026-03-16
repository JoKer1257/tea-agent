<template>
  <section class="login-page">
    <div class="login-page__panel">
      <p class="login-page__eyebrow">Consumer WeChat Auth</p>
      <h1 class="login-page__title">登录茶客身份</h1>
      <p class="login-page__summary">
        这里先用可演示的微信登录骨架打通消费者身份、会话和后续 AI 请求头。
      </p>

      <label class="login-page__field">
        <span>品牌 ID</span>
        <input v-model="brandId" type="text" />
      </label>

      <label class="login-page__field">
        <span>微信登录 code</span>
        <input v-model="code" type="text" placeholder="例如 wx_code_demo" />
      </label>

      <button
        class="login-page__action"
        type="button"
        :disabled="submitting || !brandId.trim() || !code.trim()"
        @click="submitLogin"
      >
        {{ submitting ? '登录中...' : '模拟微信登录' }}
      </button>

      <p v-if="errorMessage" class="login-page__error">{{ errorMessage }}</p>

      <div v-if="authSession" class="login-page__result">
        <h2 class="login-page__result-title">登录成功</h2>
        <p>品牌：{{ authSession.brandId }}</p>
        <p>用户：{{ authSession.userId }}</p>
        <p>OpenID：{{ authSession.openid }}</p>
        <button class="login-page__secondary" type="button" @click="router.push('/home')">
          回到首页
        </button>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import { loginConsumerWithWechatCode } from '../core/auth/consumerWechatAuth.js'

defineOptions({
  name: 'LoginPage'
})

const router = useRouter()
const authSession = ref(null)
const brandId = ref('brand_001')
const code = ref('wx_code_brand_001_demo')
const errorMessage = ref('')
const submitting = ref(false)

const submitLogin = async () => {
  if (!brandId.value.trim() || !code.value.trim() || submitting.value) {
    return
  }

  submitting.value = true
  errorMessage.value = ''

  try {
    authSession.value = await loginConsumerWithWechatCode({
      brandId: brandId.value.trim(),
      code: code.value.trim()
    })
  } catch (error) {
    errorMessage.value = error?.message ?? '登录失败，请稍后再试。'
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 24px;
  background:
    radial-gradient(circle at top, rgba(47, 107, 63, 0.12), transparent 36%),
    linear-gradient(180deg, #f5f1e8 0%, #fbfaf7 100%);
}

.login-page__panel {
  width: min(100%, 440px);
  display: grid;
  gap: 16px;
  padding: 28px;
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid rgba(36, 57, 42, 0.08);
  box-shadow: 0 20px 60px rgba(36, 57, 42, 0.08);
}

.login-page__eyebrow,
.login-page__summary,
.login-page__field span,
.login-page__result p {
  margin: 0;
  color: #617564;
}

.login-page__eyebrow {
  font-size: 12px;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}

.login-page__title,
.login-page__result-title {
  margin: 0;
  color: #24392a;
}

.login-page__field {
  display: grid;
  gap: 8px;
}

.login-page__field input {
  width: 100%;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid rgba(36, 57, 42, 0.12);
  background: #fff;
  color: #24392a;
}

.login-page__action,
.login-page__secondary {
  border: none;
  border-radius: 999px;
  padding: 12px 18px;
  font-weight: 600;
  cursor: pointer;
}

.login-page__action {
  background: #2f6b3f;
  color: #fff;
}

.login-page__secondary {
  width: fit-content;
  background: #eef2ea;
  color: #2f6b3f;
}

.login-page__action:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-page__error {
  margin: 0;
  color: #9b2c2c;
}

.login-page__result {
  display: grid;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid rgba(36, 57, 42, 0.08);
}
</style>
