<template>
  <div class="h-screen bg-gray-50 flex flex-col">
    <template v-if="aiModuleBlocked">
      <div class="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
        <p class="text-[22px] font-semibold text-gray-800">AI 对话暂未开放</p>
        <p class="text-sm leading-7 text-gray-500">
          当前品牌还没有启用 AI 模块，稍后可以返回品牌首页看看已开放的内容。
        </p>
        <van-button round plain type="primary" @click="router.back()">返回上一页</van-button>
      </div>
    </template>
    <template v-else>
    <van-nav-bar
      title="AI 品茶助手"
      left-arrow
      @click-left="router.back()"
      fixed
      placeholder
      safe-area-inset-top
    />

    <!-- Chat Messages Area -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4 pb-safe-offset" ref="chatContainer">
      <div v-for="(msg, index) in messages" :key="index" class="flex" :class="msg.role === 'user' ? 'justify-end' : 'justify-start'">
        
        <!-- Assistant Avatar -->
        <van-image
          v-if="msg.role === 'assistant'"
          round
          class="w-8 h-8 mr-2 shrink-0 bg-white shadow-sm"
          src="https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg"
        />

        <!-- Message Bubble -->
        <div 
          class="max-w-[75%] px-4 py-2 rounded-2xl text-sm"
          :class="[
            msg.role === 'user' 
              ? 'bg-primary text-white rounded-tr-sm' 
              : 'bg-white shadow-sm border border-gray-100 text-gray-800 rounded-tl-sm'
          ]"
        >
          <div v-if="msg.loading" class="flex space-x-1 items-center h-5">
            <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
            <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
            <div class="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style="animation-delay: 0.4s"></div>
          </div>
          <span v-else class="whitespace-pre-wrap leading-relaxed">{{ msg.content }}</span>
        </div>

        <!-- User Avatar -->
        <van-image
          v-if="msg.role === 'user'"
          round
          class="w-8 h-8 ml-2 shrink-0 bg-gray-200"
          icon="https://fastly.jsdelivr.net/npm/@vant/assets/cat.jpeg"
        />
      </div>
    </div>

    <!-- Input Area -->
    <div class="bg-white border-t border-gray-100 p-2 pb-safe">
      <div class="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-1 border border-gray-200">
        <input 
          v-model="inputText" 
          type="text" 
          class="flex-1 bg-transparent border-none outline-none py-2 text-sm"
          placeholder="问问茶叶特点或冲泡方法..."
          @keyup.enter="sendMessage"
          :disabled="isStreaming"
        />
        <van-button 
          round 
          type="primary" 
          size="small" 
          :disabled="!inputText.trim() || isStreaming"
          @click="sendMessage"
        >
          发送
        </van-button>
      </div>
    </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import { showToast } from 'vant'
import { createConsumerWechatAuthHeaders } from '../../core/auth/consumerWechatAuth.js'
import {
  ensureConsumerSession,
  readAiConversationSession,
  writeAiConversationSession
} from '@/core/auth/consumerSessionBridge.js'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'

const router = useRouter()
const brandStore = useBrandStore()
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const aiModuleBlocked = computed(
  () => brandStore.runtimeModules.length > 0 && !moduleAvailability.value.showChatEntry
)

const messages = ref([
  { role: 'assistant', content: `您好！我是${brandStore.config.name || '品茶助手'}。这款茶怎么泡最好喝？或者您想了解它的产地故事吗？` }
])
const inputText = ref('')
const isStreaming = ref(false)
const chatContainer = ref(null)

let sessionId = null

onMounted(() => {
  if (aiModuleBlocked.value) return
  sessionId = readAiConversationSession({
    brandId: brandStore.brandCode || 'oriental',
    channel: 'chat'
  })
  scrollToBottom()
})

const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || isStreaming.value || aiModuleBlocked.value) return

  // 1. Add User Message
  messages.value.push({ role: 'user', content: text })
  inputText.value = ''
  
  // 2. Add empty Assistant Message with loading state
  messages.value.push({ role: 'assistant', content: '', loading: true })
  scrollToBottom()

  isStreaming.value = true

  try {
    const consumerSession = ensureConsumerSession({
      brandId: brandStore.brandCode || 'oriental'
    })
    const payload = {
      brand_id: brandStore.brandCode || 'oriental',
      sku_id: 'general',
      message: text,
      openid: consumerSession.openid,
      session_id: sessionId,
      user_id: consumerSession.userId
    }

    const response = await fetch('/api/v1/ai/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...createConsumerWechatAuthHeaders({
          brandId: brandStore.brandCode || 'oriental'
        })
      },
      body: JSON.stringify(payload)
    })

    if (!response.ok) throw new Error('Network response was not ok')

    const reader = response.body.getReader()
    const decoder = new TextDecoder()
    
    // Assistant message reference for updating
    const assistantMsg = messages.value[messages.value.length - 1]
    assistantMsg.loading = false
    
    let buffer = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      
      let newlineIndex
      while ((newlineIndex = buffer.indexOf('\n\n')) >= 0) {
        const line = buffer.slice(0, newlineIndex).trim()
        buffer = buffer.slice(newlineIndex + 2)

        if (line.startsWith('data: ')) {
          const dataStr = line.slice(6)
          if (dataStr === '[DONE]') continue
          
          try {
            const data = JSON.parse(dataStr)
            
            if (data.session_id && !sessionId) {
              sessionId = data.session_id
              writeAiConversationSession({
                brandId: brandStore.brandCode || 'oriental',
                channel: 'chat',
                sessionId
              })
            } else if (data.content) {
              assistantMsg.content += data.content
              scrollToBottom()
            } else if (data.error) {
              showToast(`Error: ${data.error}`)
            }
          } catch (e) {
            console.error('Failed to parse SSE data', dataStr, e)
          }
        }
      }
    }
  } catch (error) {
    showToast('网络连接失败，请重试')
    messages.value[messages.value.length - 1].content = '对不起，我暂时无法回答。'
    messages.value[messages.value.length - 1].loading = false
  } finally {
    isStreaming.value = false
    scrollToBottom()
  }
}
</script>

<style scoped>
.pb-safe-offset {
  padding-bottom: calc(env(safe-area-inset-bottom) + 16px);
}
</style>
