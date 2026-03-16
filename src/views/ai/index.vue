<template>
  <div class="ai-page h-screen flex flex-col bg-paper" :style="brandStore.themeVars">
    <template v-if="moduleUnavailable">
      <div class="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
        <p class="font-serif text-2xl tracking-[0.18em] text-[var(--theme-primary)]">智能茶经暂未开放</p>
        <p class="text-sm leading-7 text-[var(--theme-text-sub)]">
          当前品牌还没有启用 AI 模块，稍后可返回品牌首页查看其他内容。
        </p>
        <button
          class="px-5 py-3 border border-[var(--theme-primary)]/20 text-[var(--theme-primary)] active:scale-95 transition-transform"
          type="button"
          @click="router.push(`/brand/${brandId}`)"
        >
          返回品牌首页
        </button>
      </div>
    </template>
    <template v-else>

    <!-- ===== 顶部标题 (Sutra Header) ===== -->
    <div class="flex-shrink-0 p-6 text-center border-b border-[var(--theme-primary)]/5 bg-paper/90 nav-blur z-20">
      <div class="flex items-center justify-between absolute left-5 top-7">
        <button @click="router.back()" class="text-[var(--theme-primary)] active:scale-95 transition-transform">
          <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
      <h2 class="font-serif text-xl tracking-[0.2em] text-[var(--theme-primary)]">智能茶经</h2>
      <p class="text-[10px] text-[var(--theme-text-sub)] mt-2 tracking-[0.1em] opacity-80">数字化分析茶叶韵味</p>
    </div>

    <!-- ===== 对话区 (Record Area) ===== -->
    <div
      ref="chatContainer"
      class="flex-1 overflow-y-auto px-6 py-8 space-y-10"
      style="scroll-behavior: smooth;"
    >
      <!-- 消息记录 -->
      <div
        v-for="(msg, i) in messages"
        :key="i"
        class="flex gap-4"
        :class="msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'"
      >
        <!-- Identity Icon -->
        <div 
          class="w-8 h-8 flex-shrink-0 flex items-center justify-center font-bold text-xs"
          :class="msg.role === 'user' ? 'bg-[var(--theme-primary)] text-white' : 'border-2 border-[var(--theme-accent)] text-[var(--theme-accent)]'"
        >
          {{ msg.role === 'user' ? '友' : '师' }}
        </div>

        <!-- Content Record -->
        <div class="flex-1">
          <div 
            class="font-body text-[14px] leading-[1.8] text-[var(--theme-text-main)]/80 pt-1"
            :class="{ 'text-right': msg.role === 'user' }"
          >
            <!-- Loading Indicator -->
            <div v-if="msg.loading" class="flex gap-1.5 items-center py-1" :class="{ 'justify-end': msg.role === 'user' }">
              <span v-for="j in 3" :key="j" class="w-1 h-1 rounded-full bg-[var(--theme-accent)] animate-pulse" :style="{ animationDelay: `${j * 0.2}s` }"></span>
            </div>
            <p v-else class="whitespace-pre-wrap">{{ msg.content }}</p>

            <!-- Recommendations -->
            <div v-if="msg.skus?.length" class="mt-6 space-y-4">
              <div 
                v-for="sku in msg.skus" 
                :key="sku.id"
                @click="router.push(`/brand/${brandId}/product/${sku.id}`)"
                class="group p-3 border border-[var(--theme-accent)]/20 bg-white/40 hover:bg-white transition-all cursor-pointer"
              >
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 border border-[var(--theme-primary)]/5 p-1">
                    <img :src="sku.coverUrl || skuById(sku.id)?.coverUrl" class="w-full h-full object-cover">
                  </div>
                  <div class="flex-1 text-left">
                    <h4 class="font-serif text-[13px] text-[var(--theme-primary)]">{{ sku.name }}</h4>
                    <p class="text-[11px] text-[var(--theme-text-sub)] opacity-70 mt-0.5">{{ sku.reason }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Guidance -->
      <transition name="fade">
        <div v-if="showGuide" class="pt-4 space-y-6">
          <div class="w-px h-8 bg-[var(--theme-accent)]/30 mx-auto"></div>
          <div class="grid grid-cols-2 gap-4">
            <button
              v-for="hint in quickHints"
              :key="hint.text"
              @click="sendQuickHint(hint)"
              class="text-left p-4 border border-[var(--theme-primary)]/10 bg-white/30 hover:border-[var(--theme-accent)]/40 transition-all active:scale-95"
            >
              <div class="font-serif text-[14px] text-[var(--theme-primary)] mb-1">{{ hint.text }}</div>
              <div class="text-[11px] text-[var(--theme-text-sub)] opacity-60">{{ hint.desc }}</div>
            </button>
          </div>
        </div>
      </transition>
    </div>

    <!-- ===== 输入区 (Inkwell) ===== -->
    <div class="p-6 pb-safe bg-paper/90 nav-blur border-t border-[var(--theme-primary)]/5">
      <div class="border border-[var(--theme-primary)]/30 p-3 flex items-center bg-white/50 transition-all focus-within:border-[var(--theme-accent)]/50">
        <input
          v-model="inputText"
          type="text"
          class="flex-1 bg-transparent border-none outline-none text-sm font-serif placeholder:text-[var(--theme-text-sub)]/40 text-[var(--theme-primary)]"
          placeholder="输入茶名，寻根溯源..."
          @keydown.enter="sendMessage"
          :disabled="isStreaming"
        >
        <div class="flex gap-4 text-[var(--theme-primary)]/60">
          <button @click="sendMessage" :disabled="!inputText.trim() || isStreaming" class="active:scale-90 transition-transform">
            <i class="fa fa-camera-retro hover:text-[var(--theme-accent)]"></i>
          </button>
          <button @click="sendMessage" :disabled="!inputText.trim() || isStreaming" class="active:scale-90 transition-transform">
            <i class="fa fa-pencil hover:text-[var(--theme-accent)]"></i>
          </button>
        </div>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import { createConsumerWechatAuthHeaders } from '../../core/auth/consumerWechatAuth.js'
import {
  ensureConsumerSession,
  readAiConversationSession,
  writeAiConversationSession
} from '@/core/auth/consumerSessionBridge.js'
import { ensureBrandRouteState } from '@/core/runtime-config/brandRouteEntry'
import { createRuntimePageEventTracker } from '@/core/events/runtimeEventTracker'

const route = useRoute()
const router = useRouter()
const brandStore = useBrandStore()
const brandId = computed(() => route.params.id)
const moduleUnavailable = ref(false)
const runtimePageEventTracker = createRuntimePageEventTracker()

watch(
  () => route.params.id,
  async (nextBrandId) => {
    const isReady = await ensureBrandRouteState({
      brandId: nextBrandId,
      brandStore,
      onModuleUnavailable: () => {
        moduleUnavailable.value = true
      },
      requiredModuleId: 'ai'
    })
    if (isReady) {
      moduleUnavailable.value = false
      sessionId = readAiConversationSession({
        brandId: String(nextBrandId),
        channel: 'ai'
      })
      await runtimePageEventTracker.trackPageView({
        brandId: String(nextBrandId),
        pageKey: 'ai-page',
        routePath: route.fullPath,
        runtimeModules: brandStore.runtimeModules
      })
    }
  },
  { immediate: true }
)

const messages = ref([])
const inputText = ref('')
const isStreaming = ref(false)
const chatContainer = ref(null)
let sessionId = null

const showGuide = computed(() => messages.value.length <= 1)

const quickHints = [
  { text: '推荐一款清淡的茶', desc: '适合日常饮用' },
  { text: '怎么冲泡这款茶', desc: '冲泡步骤指南' },
  { text: '这款茶产自哪里', desc: '产地与溯源' },
  { text: '有什么适合送礼的', desc: '礼品推荐' }
]

const createAssistantGreeting = () => {
  const aiName = brandStore.brand.aiName || '茶小雅'
  const aiWelcome =
    brandStore.brand.aiWelcome ||
    '请以此间“镜头”捕捉茶叶之形，或直接写下茶名。我将为您解构其海拔温差、降水润泽与炒制火候。'

  return `${aiName}在此候你。\n\n${aiWelcome}`
}

onMounted(() => {
  if (moduleUnavailable.value) return
  sessionId = readAiConversationSession({
    brandId: String(brandId.value),
    channel: 'ai'
  })
  messages.value.push({
    role: 'assistant',
    content: createAssistantGreeting()
  })
  scrollToBottom()
})

const skuById = (id) => brandStore.skus.find(s => s.id === id)

const sendQuickHint = (hint) => {
  inputText.value = hint.text
  sendMessage()
}

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || isStreaming.value || moduleUnavailable.value) return

  messages.value.push({ role: 'user', content: text })
  inputText.value = ''

  messages.value.push({ role: 'assistant', content: '', loading: true })
  await scrollToBottom()

  isStreaming.value = true

  try {
    const consumerSession = ensureConsumerSession({
      brandId: String(brandId.value)
    })
    const res = await fetch('/api/v1/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...createConsumerWechatAuthHeaders({
          brandId: String(brandId.value)
        })
      },
      body: JSON.stringify({
        brand_id: Number(brandId.value),
        message: text,
        openid: consumerSession.openid,
        session_id: sessionId,
        user_id: consumerSession.userId
      })
    })

    if (!res.ok) throw new Error('Network error')

    const assistantMsg = messages.value[messages.value.length - 1]
    assistantMsg.loading = false

    const reader = res.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      let idx
      while ((idx = buffer.indexOf('\n\n')) >= 0) {
        const line = buffer.slice(0, idx).trim()
        buffer = buffer.slice(idx + 2)

        if (!line.startsWith('data: ')) continue
        const data = line.slice(6)
        if (data === '[DONE]') continue

        try {
          const parsed = JSON.parse(data)
          if (parsed.session_id && !sessionId) {
            sessionId = parsed.session_id
            writeAiConversationSession({
              brandId: String(brandId.value),
              channel: 'ai',
              sessionId
            })
          }
          if (parsed.type === 'text' && parsed.content) {
            assistantMsg.content += parsed.content
            scrollToBottom()
          }
          if (parsed.type === 'recommend' && parsed.skus) {
            assistantMsg.skus = parsed.skus
            scrollToBottom()
          }
        } catch { /* ignore parse errors */ }
      }
    }
  } catch {
    const last = messages.value[messages.value.length - 1]
    last.loading = false
    last.content = '抱歉，暂时无法响应，请稍后再试。'
  } finally {
    isStreaming.value = false
    scrollToBottom()
  }
}

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}
</script>

<style scoped>
.nav-blur {
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}
.pb-safe {
  padding-bottom: max(1.5rem, env(safe-area-inset-bottom));
}
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.6s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}
</style>
