<template>
  <div class="result-page min-h-screen flex flex-col relative pb-32">
    
    <!-- Header -->
    <div class="relative z-10 flex justify-between items-center px-6 pt-safe pt-6 mb-8">
      <button @click="$router.back()" class="w-10 h-10 flex items-center justify-center -ml-2 text-[var(--theme-text-main)] active:scale-95 transition-transform" :class="{ 'opacity-0 pointer-events-none': isLoading }">
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="font-heading text-[12px] tracking-[0.3em] text-[var(--theme-text-sub)]">
        品鉴纪要
      </div>
      <div class="w-10"></div>
    </div>

    <div class="relative z-10 flex-1 px-8 max-w-[480px] mx-auto w-full flex flex-col items-center">
      
      <!-- Minimalist Loading State -->
      <transition name="slow-fade">
        <div v-if="isLoading" class="absolute inset-0 flex flex-col items-center justify-center -mt-20">
          <!-- Elegant slow spinning ring -->
          <div class="w-16 h-16 rounded-full border-[1px] border-[var(--theme-accent)]/20 border-t-[var(--theme-accent)] animate-spin-slow mb-8" />
          <p class="font-heading text-[16px] tracking-widest text-[var(--theme-text-sub)]">
            正在研判您的专属茶韵...
          </p>
        </div>
      </transition>

      <!-- The Result Archive -->
      <transition name="slow-fade-up">
        <div v-if="!isLoading" class="w-full flex flex-col">
          
          <!-- Identity Portrait -->
          <div class="w-full mb-12 flex flex-col items-center">
            <div class="w-[1px] h-16 bg-gradient-to-b from-transparent to-[var(--theme-accent)] mb-6 opacity-60" />
            <h2 class="font-heading text-[32px] font-medium tracking-[0.15em] text-[var(--theme-primary)] mb-6">
              {{ resultData.userType }}
            </h2>
          <div class="w-8 h-[1px] bg-[var(--theme-accent)] mb-6 opacity-60" />
            <p class="font-body text-[14px] leading-[2.4] text-[var(--theme-text-main)]/90 text-justify tracking-wide indent-7">
              {{ resultData.description }}
            </p>
            <div class="mt-6 rounded-sm border border-[var(--theme-accent)]/20 bg-white/40 px-4 py-3 text-left">
              <p class="text-[11px] tracking-[0.18em] text-[var(--theme-accent)]">本次 AI 纪要已归档</p>
              <p class="mt-2 text-[12px] leading-6 text-[var(--theme-text-sub)]">
                最近提交时间 {{ latestSessionSummary.submittedAt }}
                <span class="mx-2">·</span>
                已累计归档 {{ latestSessionSummary.totalSessions }} 次问卷结果
              </p>
            </div>
          </div>

          <!-- Product Pairings -->
          <div class="w-full">
            <h3 class="font-heading text-[14px] tracking-[0.2em] text-[var(--theme-text-sub)] mb-6 text-center">
              — 甄选佳茗 —
            </h3>
            
            <div class="space-y-6">
              <!-- Replaced bold borders with exquisite extremely thin lines -->
              <div 
                v-for="(img, idx) in productImages" :key="idx" 
                class="group flex items-center p-3 cursor-pointer border-b border-[var(--theme-text-main)]/10 hover:bg-white/30 transition-colors duration-400"
              >
                <div 
                  class="w-[80px] h-[100px] bg-cover bg-center"
                  :style="{ backgroundImage: `url(${img})` }"
                />
                <div class="ml-5 flex-1 py-1">
                  <div class="flex items-center gap-2 mb-2">
                    <span v-if="idx === 0" class="px-2 py-0.5 border border-[var(--theme-accent)] text-[var(--theme-accent)] text-[9px] tracking-[0.2em]">
                      绝配
                    </span>
                    <h4 class="font-heading text-[18px] font-medium text-[var(--theme-text-main)]">
                       {{ getProductName(idx) }}
                    </h4>
                  </div>
                  <p class="font-body text-[12px] leading-[1.8] text-[var(--theme-text-sub)]">
                    {{ idx === 0 ? '契合度极高。茶汤透亮，入口柔滑，正合您的心意。' : '另出机杼。不妨一试另一重天地的妙处。' }}
                  </p>
                </div>
              </div>
            </div>
          </div>
          
        </div>
      </transition>
    </div>

    <!-- Sticky Bottom Actions -->
    <transition name="slow-fade-up">
      <div v-show="!isLoading" class="fixed bottom-0 w-full px-8 pb-safe pt-10 pb-10 bg-gradient-to-t from-[var(--theme-bg)] via-[var(--theme-bg)] to-transparent z-40">
        <div class="flex flex-col gap-4 max-w-[320px] mx-auto">
          <app-button v-if="moduleAvailability.showLotteryAction" type="primary" @click="$router.push('/lottery')">
            领取典藏体验券
          </app-button>
          <button
            v-if="moduleAvailability.showGiftAction"
            class="font-body text-[13px] tracking-widest text-[var(--theme-text-sub)] hover:text-[var(--theme-text-main)] transition-colors py-2"
          >
            前往线上茶铺
          </button>
          <p v-if="!moduleAvailability.showLotteryAction" class="text-center font-body text-[12px] text-[var(--theme-text-sub)]/70">
            当前品牌尚未开放抽签礼遇，稍后可返回首页查看其他活动。
          </p>
          <p v-if="!moduleAvailability.showGiftAction" class="text-center font-body text-[12px] text-[var(--theme-text-sub)]/70">
            当前品牌尚未开放茶礼模块，暂时无法继续前往线上茶铺。
          </p>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFlowStore } from '@/stores/flow'
import { useBrandStore } from '@/stores/brand'
import AppButton from '@/components/common/AppButton.vue'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'

const router = useRouter()
const flowStore = useFlowStore()
const brandStore = useBrandStore()

const productImages = computed(() => brandStore.config.productImages)
const isLoading = ref(false)
const resultData = computed(() => flowStore.aiResult)
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const latestSessionSummary = computed(() => ({
  submittedAt: flowStore.lastSubmittedAt || '刚刚',
  totalSessions: flowStore.aiSessions.length || 1
}))

onMounted(() => {
  flowStore.hydrateAiSessions()
  // If user accesses directly without data, fallback
  if (!resultData.value.userType) {
    flowStore.setAiResult({
      userType: '雅客 · 清茗',
      description: '春水煎茶，且尽杯中物。',
      skus: []
    })
  }
})
</script>

<style scoped>
.animate-spin-slow {
  animation: spin 3s linear infinite;
}

.slow-fade-enter-active,
.slow-fade-leave-active {
  transition: opacity 0.8s ease;
}
.slow-fade-enter-from,
.slow-fade-leave-to {
  opacity: 0;
}

.slow-fade-up-enter-active {
  transition: all 1s cubic-bezier(0.16, 1, 0.3, 1);
  transition-delay: 0.2s;
}
.slow-fade-up-leave-active {
  transition: all 0.4s ease;
}
.slow-fade-up-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.slow-fade-up-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>
