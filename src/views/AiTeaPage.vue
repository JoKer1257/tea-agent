<template>
  <div class="page" id="tab-ai" style="background-color: #F2EFE9; background-image: url('https://www.transparenttextures.com/patterns/rice-paper.png'); background-blend-mode: soft-light;">
    <div style="height: 100vh; display: flex; flex-direction: column;">
      <div style="padding: 24px; text-align: center; border-bottom: 1px solid rgba(36, 57, 42, 0.05);">
        <h2 style="font-family: serif; font-size: 20px; letter-spacing: 0.2em;">智能茶经</h2>
        <p style="font-size: 10px; color: #9CA3AF; margin-top: 8px; letter-spacing: 0.1em;">数字化分析茶叶韵味</p>
      </div>

      <div style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 24px; overflow-y: auto; padding-bottom: 80px;" ref="chatContainer">
        <!-- 茶师欢迎消息 -->
        <div style="display: flex; gap: 12px;">
          <div style="width: 32px; height: 32px; border: 2px solid #BC611E; color: #BC611E; font-weight: bold; display: flex; align-items: center; justify-content: center; font-size: 12px; flex-shrink: 0;">茶师</div>
          <div style="flex: 1; font-size: 12px; line-height: 1.8; color: #6B7280; padding-top: 4px; background-color: rgba(255, 255, 255, 0.8); padding: 12px; border-radius: 4px; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
            茶友，久候了。
            <br><br>
            请以此间"镜头"捕捉茶叶之形，或直接写下茶名。我将为您解构其海拔温差、降水润泽与炒制火候。
          </div>
        </div>

        <!-- 对话消息列表 -->
        <div v-for="(message, index) in messages" :key="index" class="flex gap-3"
             :class="{ 'flex-row-reverse': message.type === 'user' }">
          <div v-if="message.type === 'ai'" 
               class="w-8 h-8 border-2 border-accent text-accent font-bold flex items-center justify-center text-xs flex-shrink-0">茶师</div>
          <div v-else 
               class="w-8 h-8 rounded-full overflow-hidden border-2 border-accent/30 flex-shrink-0">
            <img src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=200&auto=format&fit=crop"
                 class="w-full h-full object-cover" alt="用户头像">
          </div>
          <div class="flex-1 text-xs leading-[1.8] pt-1 max-w-[80%]"
               :class="{ 
                 'text-gray-600 bg-white/80 p-3 rounded-sm shadow-sm': message.type === 'ai',
                 'text-darkGreen bg-accent/10 p-3 rounded-sm': message.type === 'user'
               }">
            <div v-if="message.streaming" class="streaming-text">{{ message.content }}</div>
            <div v-else>{{ message.content }}</div>
          </div>
        </div>

        <!-- 正在输入指示器 -->
        <div v-if="isStreaming" class="flex gap-3">
          <div class="w-8 h-8 border-2 border-accent text-accent font-bold flex items-center justify-center text-xs flex-shrink-0">茶师</div>
          <div class="flex-1 text-xs leading-[1.8] text-gray-600 pt-1 bg-white/80 p-3 rounded-sm shadow-sm">
            <div class="typing-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      </div>

      <div style="padding: 16px; margin-bottom: 80px;">
        <div style="border: 1px solid rgba(36, 57, 42, 0.3); padding: 12px; display: flex; align-items: center; background-color: rgba(255, 255, 255, 0.5); transition: all 0.2s ease;" onmouseover="this.style.borderColor='rgba(188, 97, 30, 0.4)'" onmouseout="this.style.borderColor='rgba(36, 57, 42, 0.3)'">
          <input 
            v-model="inputMessage" 
            @keyup.enter="sendMessage"
            type="text" 
            placeholder="输入茶名，寻根溯源..."
            style="flex: 1; background-color: transparent; border: none; outline: none; font-size: 12px; font-family: serif; color: inherit;"
            :disabled="isStreaming"
            placeholder-style="color: #9CA3AF;">
          <div style="display: flex; gap: 12px; color: rgba(36, 57, 42, 0.6);">
            <i class="fa fa-camera-retro" style="transition: all 0.2s ease; cursor: pointer;" @click="captureImage" onmouseover="this.style.color='#BC611E'" onmouseout="this.style.color='rgba(36, 57, 42, 0.6)'"></i>
            <i class="fa fa-pencil" style="transition: all 0.2s ease; cursor: pointer;" @click="focusInput" onmouseover="this.style.color='#BC611E'" onmouseout="this.style.color='rgba(36, 57, 42, 0.6)'"></i>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import aiService from '../services/aiService'
import { aiMockService } from '../services/aiMockService'

const router = useRouter()
const chatContainer = ref(null)
const inputMessage = ref('')
const messages = ref([])
const isStreaming = ref(false)
const dailyLimit = ref({ remaining: 10, used: 0, limit: 10 })

// 获取今日使用限制
const fetchDailyLimit = async () => {
  try {
    const data = await aiService.checkDailyLimit()
    dailyLimit.value = data
  } catch (error) {
    console.error('获取使用限制失败:', error)
  }
}

// 发送消息
const sendMessage = async () => {
  if (!inputMessage.value.trim() || isStreaming.value) return

  // 检查使用限制
  if (dailyLimit.value.remaining <= 0) {
    alert(`今日 AI 对话次数已用完 (${dailyLimit.value.used}/${dailyLimit.value.limit})，请明天再试。`)
    return
  }

  const userMessage = inputMessage.value.trim()
  messages.value.push({
    type: 'user',
    content: userMessage,
    timestamp: new Date().toISOString()
  })
  
  inputMessage.value = ''
  isStreaming.value = true
  
  await scrollToBottom()
  
  // 添加 AI 消息占位符
  const aiMessage = {
    type: 'ai',
    content: '',
    streaming: true,
    timestamp: new Date().toISOString()
  }
  messages.value.push(aiMessage)
  
  // 判断是否使用模拟服务（开发模式）
  const isDevMode = import.meta.env.VITE_DEV_MODE === 'true'
  
  if (isDevMode) {
    // 使用模拟服务
    await streamMockResponse(userMessage, aiMessage)
  } else {
    // 使用真实的 AI 服务
    await aiService.chat(
      userMessage,
      // onChunk - 流式数据回调
      (chunk) => {
        if (chunk.type === 'content') {
          aiMessage.content += chunk.content
        } else if (chunk.type === 'error') {
          aiMessage.content = '抱歉，我暂时无法回答这个问题。请尝试其他问题。'
          aiMessage.streaming = false
          isStreaming.value = false
        }
        scrollToBottom()
      },
      // onComplete - 完成回调
      () => {
        aiMessage.streaming = false
        isStreaming.value = false
        // 更新使用限制
        fetchDailyLimit()
        scrollToBottom()
      },
      // onError - 错误回调
      (error) => {
        console.error('AI Chat Error:', error)
        aiMessage.content = '网络连接出现问题，请稍后重试。'
        aiMessage.streaming = false
        isStreaming.value = false
      }
    )
  }
}

// 模拟流式响应
const streamMockResponse = async (userMessage, aiMessage) => {
  try {
    for await (const chunk of aiMockService.streamResponse(userMessage)) {
      if (chunk.type === 'content') {
        aiMessage.content += chunk.content
        await scrollToBottom()
      } else if (chunk.type === 'done') {
        break
      }
    }
    
    aiMessage.streaming = false
    isStreaming.value = false
    // 模拟更新使用限制
    dailyLimit.value = {
      remaining: Math.max(0, dailyLimit.value.remaining - 1),
      used: dailyLimit.value.used + 1,
      limit: dailyLimit.value.limit
    }
    await scrollToBottom()
  } catch (error) {
    console.error('Mock AI Error:', error)
    aiMessage.content = '模拟服务出现问题，请稍后重试。'
    aiMessage.streaming = false
    isStreaming.value = false
  }
}

// 滚动到底部
const scrollToBottom = async () => {
  await nextTick()
  if (chatContainer.value) {
    chatContainer.value.scrollTop = chatContainer.value.scrollHeight
  }
}

// 拍照功能
const captureImage = () => {
  // 检查是否在微信环境
  const isWechat = /micromessenger/i.test(navigator.userAgent)
  
  if (isWechat) {
    // 微信环境，可以使用 JSSDK 选择图片
    if (window.wx) {
      wx.chooseImage({
        count: 1,
        sizeType: ['compressed'],
        sourceType: ['camera'],
        success: (res) => {
          // 这里可以上传图片并识别茶叶
          const localId = res.localIds[0]
          inputMessage.value = '[图片] 请帮我识别这款茶叶'
          sendMessage()
        },
        fail: () => {
          alert('选择图片失败')
        }
      })
    } else {
      alert('微信 JSSDK 未加载完成')
    }
  } else {
    // 非微信环境，提示使用文件选择
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'image/*'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        // 这里可以上传图片
        inputMessage.value = `[图片] ${file.name}`
        sendMessage()
      }
    }
    input.click()
  }
}

// 聚焦输入框
const focusInput = () => {
  const input = chatContainer.value?.querySelector('input[type="text"]')
  if (input) input.focus()
}

// 组件挂载时获取限制信息
onMounted(() => {
  scrollToBottom()
  fetchDailyLimit()
  
  // 加载历史记录（可选）
  loadChatHistory()
})

// 加载聊天历史
const loadChatHistory = async () => {
  try {
    const history = await aiService.getChatHistory(1, 10)
    if (history.sessions && history.sessions.length > 0) {
      // 这里可以恢复最近的对话
      // 暂时只加载欢迎消息
    }
  } catch (error) {
    console.error('加载历史记录失败:', error)
  }
}
</script>

<style scoped>
.page {
  background-color: #F2EFE9;
  background-image: url("https://www.transparenttextures.com/patterns/rice-paper.png");
  background-blend-mode: soft-light;
}

.typing-indicator {
  display: flex;
  gap: 4px;
}

.typing-indicator span {
  width: 4px;
  height: 4px;
  background-color: #5D7052;
  border-radius: 50%;
  animation: typing 1.4s infinite;
}

.typing-indicator span:nth-child(2) {
  animation-delay: 0.2s;
}

.typing-indicator span:nth-child(3) {
  animation-delay: 0.4s;
}

@keyframes typing {
  0%, 60%, 100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-10px);
    opacity: 1;
  }
}

.streaming-text::after {
  content: '▊';
  animation: blink 1s infinite;
  color: #5D7052;
}

@keyframes blink {
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}
</style>
