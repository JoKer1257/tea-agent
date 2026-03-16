<template>
  <div class="product-page min-h-screen pb-32 animate-fade-in">
    <!-- Fixed Transparent Header -->
    <div class="fixed top-0 w-full z-50 flex justify-between items-center px-6 pt-safe pt-4 pb-2 bg-gradient-to-b from-black/40 to-transparent">
      <button @click="$router.push('/welcome')" class="w-10 h-10 flex items-center justify-center rounded-full text-white/90 backdrop-blur-md bg-black/10 active:scale-95 transition-transform">
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button class="w-10 h-10 flex items-center justify-center rounded-full text-white/90 backdrop-blur-md bg-black/10 active:scale-95 transition-transform">
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
        </svg>
      </button>
    </div>

    <!-- Hero Product Shot -->
    <div class="relative w-full h-[60vh] bg-[#F7F4EC]">
      <div 
        class="absolute inset-0 bg-cover bg-center"
        :style="{ backgroundImage: `url(${productImages[0] || storyImages[0]})` }"
      />
      <!-- Soft gradient fading into rice paper background -->
      <div class="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[var(--theme-bg)] to-transparent" />
    </div>

    <!-- Premium Editorial Content -->
    <div class="relative z-10 px-8 -mt-6">
      
      <!-- Title Block -->
      <div class="text-center mb-10">
        <span class="inline-block px-3 py-1 border border-[var(--theme-accent)]/30 text-[var(--theme-accent)] text-[10px] tracking-[0.2em] rounded-sm mb-4">
          大师手制系列
        </span>
        <h1 class="font-heading text-[32px] font-medium text-[var(--theme-text-main)] mb-2">
          凝霭 · 高山云雾
        </h1>
        <p class="font-body text-[14px] tracking-widest text-[var(--theme-text-sub)]">
          手工炭焙 / 原叶直采 / 限量供应
        </p>
      </div>

      <div class="w-8 h-[1px] bg-[var(--theme-accent)] mx-auto mb-10 opacity-50" />

      <!-- Tab Navigation -->
      <div class="flex justify-center gap-8 mb-10 border-b border-[var(--theme-text-main)]/5 pb-4">
        <button 
          v-for="(tab, idx) in tabs" :key="idx"
          @click="activeTab = idx"
          class="relative font-heading text-[15px] tracking-widest transition-colors duration-400"
          :class="activeTab === idx ? 'text-[var(--theme-text-main)]' : 'text-[var(--theme-text-sub)]'"
        >
          {{ tab }}
          <!-- Elegant gold dot indicator -->
          <span 
            class="absolute -bottom-5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[var(--theme-accent)] transition-all duration-400"
            :class="activeTab === idx ? 'opacity-100 scale-100' : 'opacity-0 scale-50'"
          />
        </button>
      </div>

      <!-- Tab Content Area (Simulated) -->
      <div class="font-body text-[15px] leading-[2.2] text-[var(--theme-text-main)]/80 text-justify tracking-wide">
        <transition name="fade" mode="out-in">
          <div :key="activeTab">
            <p v-if="activeTab === 0" class="indent-8">
              每一片原叶皆采自海拔一千八百米以上的云雾高山。经传统手工炭焙，十二道工序唤醒其内在的自然真味。茶汤澄黄明亮，入口甘醇，饮后唇齿留香，宛如品读一部光阴流转的山林史诗。
            </p>
            <p v-if="activeTab === 1" class="indent-8">
              寻根溯源，此茶产自武夷深处的百年茶园。土壤饱含矿物质，四周流泉飞瀑，终年云雾缭绕。得天独厚的微气候，造就了其不可复制的独特岩韵。每一口，都是这方水土的馈赠。
            </p>
            <p v-if="activeTab === 2">
              <span class="block mb-2"><span class="text-[var(--theme-accent)] mr-2">水温</span> 90°C - 95°C 为宜。</span>
              <span class="block mb-2"><span class="text-[var(--theme-accent)] mr-2">茶量</span> 约 5-8 克。</span>
              <span class="block"><span class="text-[var(--theme-accent)] mr-2">手法</span> 温杯涤具后，悬壶高冲，使茶叶在盖碗中充分翻滚。首泡十秒出汤，其后每泡递增三至五秒即可。</span>
            </p>
          </div>
        </transition>
      </div>

    </div>

    <!-- Fixed Bottom Actions -->
    <div class="fixed bottom-0 w-full px-6 pb-safe pt-8 pb-8 bg-gradient-to-t from-[var(--theme-bg)] via-[var(--theme-bg)] to-transparent z-40">
      <div class="flex gap-4 max-w-[400px] mx-auto">
        <div class="flex-1">
          <app-button
            data-testid="story-quiz-entry"
            :type="quizModuleBlocked ? 'ghost' : 'outline'"
            class="w-full"
            @click="handleQuizEntry"
          >
            {{ quizEntryState.buttonLabel }}
          </app-button>
        </div>
        <div class="flex-[2]">
          <app-button type="primary" class="w-full text-[16px]">
            立即品鉴 <span class="text-[12px] opacity-80 ml-2 font-body font-normal">¥298</span>
          </app-button>
        </div>
      </div>
      <p v-if="quizModuleBlocked" class="mt-4 text-center text-[12px] text-[var(--theme-text-sub)]/75">
        {{ quizEntryState.helperText }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import AppButton from '@/components/common/AppButton.vue'
import { createStoryQuizEntryState } from './storyEntryGuard'

const router = useRouter()
const brandStore = useBrandStore()
const productImages = computed(() => brandStore.config.productImages)
const storyImages = computed(() => brandStore.config.storyImages)
const quizEntryState = computed(() => createStoryQuizEntryState(brandStore.runtimeModules))
const quizModuleBlocked = computed(() => quizEntryState.value.blocked)

const tabs = ['品鉴', '溯源', '冲泡']
const activeTab = ref(0)

const handleQuizEntry = () => {
  if (quizModuleBlocked.value) {
    return
  }

  router.push('/quiz')
}
</script>

<style scoped>
.animate-fade-in {
  animation: fadeIn 0.8s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease, transform 0.4s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
