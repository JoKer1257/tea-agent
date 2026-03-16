<template>
  <div class="quiz-page min-h-screen flex flex-col relative pb-10">
    <template v-if="quizModuleBlocked">
      <div class="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
        <p class="font-heading text-[20px] tracking-[0.18em] text-[var(--theme-text-main)]">问卷体验暂未开放</p>
        <p class="font-body text-[13px] leading-7 text-[var(--theme-text-sub)]">
          当前品牌还没有启用问卷模块，稍后可返回品牌首页查看其他已开放内容。
        </p>
        <app-card customClass="w-full max-w-[320px] text-left">
          <p class="font-body text-[12px] leading-6 text-[var(--theme-text-sub)]">
            启用问卷模块后，这里会继续引导用户完成偏好问答，并进入 AI 结果页。
          </p>
        </app-card>
      </div>
    </template>
    <template v-else>
    
    <!-- Elegant Navigation -->
    <div class="relative z-10 flex justify-between items-center px-6 pt-safe pt-6 mb-16">
      <button @click="goBack" class="w-10 h-10 flex items-center justify-center -ml-2 text-[var(--theme-text-main)] active:scale-95 transition-transform">
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="font-heading text-[12px] tracking-[0.3em] text-[var(--theme-text-sub)]">
        寻茶 · 卷 {{ ['一', '二', '三'][currentStep - 1] }}
      </div>
      <div class="w-10"></div>
    </div>

    <!-- AI Inquiry (No bubbles, just elegant typography) -->
    <div class="relative z-10 px-10 flex flex-col items-center flex-1 max-w-[480px] mx-auto w-full">
      <transition name="fade-up" mode="out-in">
        <div :key="currentStep" class="w-full flex-1 flex flex-col">
          
          <div class="flex flex-col items-center text-center mb-16">
            <!-- AI Avatar replacement: A simple antique tea cup icon -->
            <svg class="w-8 h-8 mb-6 text-[var(--theme-accent)] opacity-80" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 10h16M4 14h16M6 18h12a2 2 0 002-2V6H4v10a2 2 0 002 2z" />
            </svg>
            <h2 class="font-heading text-[22px] font-medium leading-[1.8] tracking-widest text-[var(--theme-text-main)]">
              {{ currentQuestion.title }}
            </h2>
          </div>
          
          <!-- Elegant Vertical Options -->
          <div class="space-y-5 mt-auto pb-10">
            <app-card 
              v-for="(option, index) in currentQuestion.options" 
              :key="index"
              @click="selectOption(option)"
              class="quiz-option relative flex items-center justify-between px-7 py-5 cursor-pointer group"
              :class="{ 
                'border-[var(--theme-primary)] bg-[var(--theme-primary)]/5': selectedIndex === index,
                'opacity-0 translate-y-4': isProcessing && selectedIndex !== index,
                'pointer-events-none': isProcessing
              }"
              style="transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);"
            >
              <span 
                class="font-body text-[16px] tracking-widest transition-colors duration-400" 
                :class="selectedIndex === index ? 'text-[var(--theme-primary)] font-medium' : 'text-[var(--theme-text-main)]'"
              >
                {{ option }}
              </span>
              
              <!-- Traditional Gold Ring Selector -->
              <div 
                class="w-5 h-5 rounded-full border border-[var(--theme-accent)] flex items-center justify-center transition-all duration-400"
                :class="selectedIndex === index ? 'bg-[var(--theme-accent)]' : 'bg-transparent border-opacity-30'"
              >
                <div 
                  class="w-2 h-2 rounded-full bg-[var(--theme-bg)] transition-transform duration-400 delay-100"
                  :class="selectedIndex === index ? 'scale-100' : 'scale-0'"
                />
              </div>
            </app-card>
          </div>
          
        </div>
      </transition>
    </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useFlowStore } from '@/stores/flow'
import { useBrandStore } from '@/stores/brand'
import AppCard from '@/components/common/AppCard.vue'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'
import { createRuntimePageEventTracker } from '@/core/events/runtimeEventTracker'

const router = useRouter()
const flowStore = useFlowStore()
const brandStore = useBrandStore()

const currentStep = ref(1)
const totalSteps = 3
const isProcessing = ref(false)
const selectedIndex = ref(null)
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const quizModuleBlocked = computed(
  () => brandStore.runtimeModules.length > 0 && !moduleAvailability.value.showQuizAction
)
const runtimePageEventTracker = createRuntimePageEventTracker()

onMounted(async () => {
  if (quizModuleBlocked.value || !brandStore.brandId) {
    return
  }

  await runtimePageEventTracker.trackPageView({
    brandId: String(brandStore.brandId),
    pageKey: 'quiz-page',
    routePath: '/quiz',
    runtimeModules: brandStore.runtimeModules
  })
})

const questions = [
  {
    key: 'q1',
    title: '品茗之时，您最在意茶汤的哪种特质？',
    options: ['清爽解腻', '醇厚回甘', '高扬花香', '提神醒脑']
  },
  {
    key: 'q2',
    title: '平日里，您常在何种境遇下饮茶？',
    options: ['案牍劳形之时', '居家独处之境', '三五知己小聚', '商务宴客之所']
  },
  {
    key: 'q3',
    title: '比起浓烈，您更倾心于哪般细腻？',
    options: ['清幽雅致', '柔和甜润', '层次丰富', '岩韵陈香']
  }
]

const currentQuestion = computed(() => questions[currentStep.value - 1])

const goBack = () => {
  if (currentStep.value > 1) {
    currentStep.value--
    selectedIndex.value = null
  } else {
    router.back()
  }
}

const selectOption = (option) => {
  if (isProcessing.value || quizModuleBlocked.value) return
  
  selectedIndex.value = currentQuestion.value.options.indexOf(option)
  isProcessing.value = true
  
  setTimeout(async () => {
    flowStore.setAnswer(currentQuestion.value.key, option)

    if (currentStep.value < totalSteps) {
      currentStep.value++
      selectedIndex.value = null
      isProcessing.value = false
    } else {
      await submitToAi(option)
    }
  }, 600) // Slower, more elegant progression
}

const submitToAi = async (finalOption) => {
  if (quizModuleBlocked.value) return
  // Show "Analyzing" message
  flowStore.setAiResult({
    userType: '正在研墨...',
    description: '茶童正在为您整理品鉴偏好，请稍候。',
    skus: []
  })
  
  // Call the real backend FastAPI endpoint
  await flowStore.submitQuizToAi(Number(brandStore.brandId ?? 1))
  
  router.push('/result')
}
</script>

<style scoped>
.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);
}
.fade-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

.quiz-option:hover {
  border-color: rgba(199, 168, 107, 0.4);
}
</style>
