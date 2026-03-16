<template>
  <div class="lottery-page min-h-screen flex flex-col pb-16 bg-paper">
    <template v-if="moduleUnavailable">
      <div class="flex-1 flex flex-col items-center justify-center px-8 text-center gap-4">
        <p class="font-serif text-2xl tracking-[0.18em] text-[var(--theme-primary)]">抽签活动暂未开放</p>
        <p class="text-sm leading-7 text-[var(--theme-text-sub)]">
          当前品牌还没有启用抽签模块，返回品牌首页看看其它已开放内容。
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

    <!-- ===== 顶部导航 (Sticky Nav) ===== -->
    <div class="sticky top-0 nav-blur z-40 px-5 py-4 flex justify-between items-center border-b border-[var(--theme-primary)]/5">
      <button
        @click="router.back()"
        class="text-[var(--theme-primary)] active:scale-95 transition-transform"
        :class="{ 'opacity-0 pointer-events-none': hasDrawn }"
      >
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="font-serif text-[14px] tracking-[0.2em] text-[var(--theme-primary)]">佳茗结缘</div>
      <div class="w-10"></div>
    </div>

    <!-- ===== 标题区 (Zen Style) ===== -->
    <div class="flex flex-col items-center text-center px-8 mt-8 mb-10">
      <div class="w-[1px] h-8 bg-gradient-to-b from-transparent to-[var(--theme-accent)] mb-4 opacity-50"></div>
      <h1 class="font-serif text-[26px] font-medium tracking-[0.2em] text-[var(--theme-primary)] mb-3">
        求其上上签
      </h1>
      <p class="font-body text-[11px] tracking-[0.2em] text-[var(--theme-text-sub)] leading-relaxed">
        {{ activityInfo?.description || '心有林泉，机缘自现。翻启一枚盲盒，试问今日茶缘。' }}
      </p>

      <!-- Draw Chances -->
      <div v-if="chancesLeft !== null" class="mt-5 flex items-center gap-1.5">
        <div 
          v-for="i in maxChances" 
          :key="i"
          class="w-1.5 h-1.5 rounded-full border border-[var(--theme-accent)]/30"
          :class="i <= chancesLeft ? 'bg-[var(--theme-accent)]' : 'bg-transparent'"
        ></div>
        <span class="text-[10px] font-serif text-[var(--theme-text-sub)] opacity-70 ml-1">今日余 {{ chancesLeft }} 缘</span>
      </div>
    </div>

    <!-- ===== Fortune Grid (九宫格 - Framed Tyle) ===== -->
    <div class="px-5 flex-1 flex flex-col items-center justify-center">
      <div class="grid grid-cols-3 gap-4 w-full max-w-[320px]" style="perspective: 1000px;">
        <div
          v-for="(_, i) in 9"
          :key="i"
          class="fortune-tile relative aspect-square cursor-pointer"
          :class="{ 'pointer-events-none': hasDrawn || isDrawing }"
          @click="drawFortune(i)"
        >
          <div
            class="tile-inner w-full h-full relative"
            :class="{ 'is-flipped': flippedIndex === i || (revealAll && i !== flippedIndex) }"
          >
            <!-- Face (Front) -->
            <div class="tile-front absolute inset-0 flex items-center justify-center border border-[var(--theme-primary)]/10 bg-white/40 shadow-sm">
              <div v-if="!isStarted" class="p-2 border border-[var(--theme-primary)]/5 opacity-40">
                <div class="w-6 h-6 border rotate-45 border-[var(--theme-accent)]/30"></div>
              </div>
            </div>

            <!-- Result (Back) -->
            <div
              class="tile-back absolute inset-0 flex items-center justify-center border shadow-xl"
              :class="i === flippedIndex
                ? 'bg-[var(--theme-primary)] border-[var(--theme-accent)]/50'
                : 'bg-[var(--theme-primary)]/20 border-transparent opacity-40 grayscale'"
            >
              <span
                class="font-serif text-[15px] tracking-[0.2em] vertical-text"
                :class="i === flippedIndex ? 'text-[var(--theme-accent)]' : 'text-[var(--theme-primary)]/60'"
              >
                {{ tileLabels[i] }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <!-- Loading Tracker -->
      <transition name="fade">
        <div v-if="isDrawing" class="mt-12 flex flex-col items-center gap-4">
          <div class="w-6 h-6 border-2 border-[var(--theme-accent)]/20 border-t-[var(--theme-accent)] rounded-full animate-spin"></div>
          <p class="font-serif text-[11px] tracking-widest text-[var(--theme-text-sub)]">正在卜算茶缘...</p>
        </div>
      </transition>
    </div>

    <!-- ===== Result Drawer ===== -->
    <transition name="slide-up">
      <div
        v-if="hasDrawn"
        class="fixed bottom-0 left-0 right-0 p-8 pt-12 bg-paper/95 nav-blur border-t border-[var(--theme-primary)]/5 z-40"
        style="padding-bottom: max(32px, env(safe-area-inset-bottom));"
      >
        <div class="flex flex-col items-center text-center max-w-[320px] mx-auto">
          <div v-if="drawResult.isWin">
            <h3 class="font-serif text-[18px] text-[var(--theme-primary)] mb-6 tracking-[0.1em]">
               {{ drawResult.prizeName }}
            </h3>
            <app-button type="primary" class="w-full" @click="router.push('/coupons')">
              呈览福礼
            </app-button>
          </div>
          <div v-else>
            <p class="font-serif text-[16px] text-[var(--theme-text-sub)] mb-8">缘分尚浅，期待来日方长</p>
          </div>
          <button
            @click="router.push(`/brand/${brandId}`)"
            class="mt-6 text-[12px] font-serif text-[var(--theme-text-sub)]/60 tracking-widest hover:text-[var(--theme-primary)] transition-colors"
          >
            返回寻茶
          </button>
        </div>
      </div>
    </transition>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import { ensureBrandRouteState } from '@/core/runtime-config/brandRouteEntry'
import { createRuntimePageEventTracker } from '@/core/events/runtimeEventTracker'

const route = useRoute()
const router = useRouter()
const brandStore = useBrandStore()
const runtimeEventTracker = createRuntimePageEventTracker()
const brandId = computed(() => route.params.id)
const moduleUnavailable = ref(false)

watch(
  () => route.params.id,
  async (nextBrandId) => {
    const isReady = await ensureBrandRouteState({
      brandId: nextBrandId,
      brandStore,
      onModuleUnavailable: () => {
        moduleUnavailable.value = true
      },
      requiredModuleId: 'lottery'
    })
    if (isReady) {
      moduleUnavailable.value = false
    }
  },
  { immediate: true }
)

const activityInfo = ref(null)
const chancesLeft = ref(null)
const maxChances = ref(1)
const activityId = ref(null)

const hasDrawn = ref(false)
const isDrawing = ref(false)
const flippedIndex = ref(-1)
const revealAll = ref(false)

const drawResult = ref({ isWin: false, prizeName: '', couponCode: '' })

// 九宫格文字（仅装饰，实际结果由后端决定）
const tileLabels = ['上上签', '得佳茗', '半生闲', '遇知音', '茶缘至', '空欢喜', '得佳茗', '遇知音', '半生闲']

onMounted(async () => {
  if (moduleUnavailable.value) return
  await loadActivity()
})

const loadActivity = async () => {
  try {
    const res = await fetch(`/api/v1/lottery/active?brand_id=${brandId.value}`)
    if (!res.ok) return
    const data = await res.json()
    activityInfo.value = data
    activityId.value = data.id

    const chancesRes = await fetch(`/api/v1/lottery/chances?act_id=${data.id}`)
    if (chancesRes.ok) {
      const cd = await chancesRes.json()
      chancesLeft.value = cd.remaining ?? 1
      maxChances.value = cd.daily_limit ?? 1
    }
  } catch {
    // 开发模式：mock 活动数据
    if (import.meta.env.DEV) {
      activityInfo.value = { id: 1, description: '心有林泉，机缘自现。翻启一枚盲盒，试问今日茶缘。' }
      activityId.value = 1
      chancesLeft.value = 1
      maxChances.value = 1
    }
  }
}

const drawFortune = async (index) => {
  if (hasDrawn.value || isDrawing.value || moduleUnavailable.value) return
  if (chancesLeft.value !== null && chancesLeft.value <= 0) return

  flippedIndex.value = index
  isDrawing.value = true

  try {
    const res = await fetch('/api/v1/lottery/draw', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ activity_id: activityId.value })
    })

    if (res.ok) {
      const data = await res.json()
      drawResult.value = {
        isWin: data.is_win,
        prizeName: data.coupon_code ? data.prize_name || '专属优惠券' : '',
        couponCode: data.coupon_code || ''
      }
    } else {
      // 开发模式 mock
      const mockWin = Math.random() > 0.4
      drawResult.value = {
        isWin: mockWin,
        prizeName: mockWin ? '【凝霭】尝鲜七折体验券' : '',
        couponCode: mockWin ? 'YJ' + Math.random().toString(36).slice(2, 10).toUpperCase() : ''
      }
    }
  } catch {
    const mockWin = Math.random() > 0.4
    drawResult.value = {
      isWin: mockWin,
      prizeName: mockWin ? '【凝霭】尝鲜七折体验券' : '',
      couponCode: ''
    }
  } finally {
    isDrawing.value = false
    hasDrawn.value = true
    if (chancesLeft.value !== null) chancesLeft.value = Math.max(0, chancesLeft.value - 1)
    try {
      await runtimeEventTracker.trackBusinessEvent({
        brandId: String(brandId.value ?? ''),
        channel: 'lottery',
        eventName: 'lottery_draw',
        page: '/lottery',
        properties: {
          isWin: drawResult.value.isWin,
          prizeName: drawResult.value.prizeName || ''
        },
        runtimeModules: brandStore.runtimeModules
      })
    } catch {
      // Keep the draw flow resilient when analytics is unavailable.
    }

    // 延迟揭示其他格
    setTimeout(() => { revealAll.value = true }, 400)
  }
}
</script>

<style scoped>
.pt-safe-top {
  padding-top: max(16px, env(safe-area-inset-top));
}
.tile-inner {
  transition: transform 0.7s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  transform-style: preserve-3d;
}
.tile-inner.is-flipped {
  transform: rotateY(180deg);
}
.tile-front, .tile-back {
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.tile-back {
  transform: rotateY(180deg);
}
.fade-enter-active, .fade-leave-active { transition: opacity 0.3s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
.slide-up-enter-active { transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1); transition-delay: 0.8s; }
.slide-up-leave-active { transition: all 0.3s ease; }
.slide-up-enter-from { opacity: 0; transform: translateY(30px); }
.slide-up-leave-to { opacity: 0; transform: translateY(30px); }
</style>
