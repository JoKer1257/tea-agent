<template>
  <div class="page active bg-paper" id="tab-home">
    <!-- Navigation Bar (nav-blur) -->
    <div class="sticky top-0 nav-blur z-40 px-4 py-4 flex justify-between items-center border-b border-[var(--theme-primary)]/5 bg-paper/90">
      <div class="flex items-baseline gap-2">
        <span class="font-serif font-bold text-base">时令</span>
        <span class="text-[10px] text-gray-400 tracking-widest uppercase">Seasonal</span>
      </div>
      <div class="flex gap-4 text-gray-600">
        <i class="fa fa-search transition-all hover:text-[var(--theme-accent)]"></i>
        <i class="fa fa-bookmark-o transition-all hover:text-[var(--theme-accent)]"></i>
      </div>
    </div>

    <!-- Featured Banner -->
    <div v-if="homeContent.showHero" class="px-4 py-4">
      <div class="relative overflow-hidden rounded-sm h-40 transition-all duration-800 hover:-translate-y-1 hover:shadow-lg group">
        <img 
          :src="homeContent.featuredImage || 'https://images.unsplash.com/photo-1546852199-2d8e8c531631?q=80&w=800&auto=format&fit=crop'"
          class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[2000ms]" 
          alt="茶山"
        >
        <div class="absolute inset-0 bg-black/20 hover:bg-black/10 transition-all"></div>
        <div class="absolute inset-0 p-6 flex flex-col items-center justify-center text-white">
          <div class="w-px h-8 bg-white mb-3"></div>
          <h2 class="text-xl font-serif tracking-[0.2em]">{{ homeContent.heroTitle }}</h2>
          <p class="text-[10px] tracking-[0.2em] mt-1 opacity-80">{{ homeContent.heroSubtitle }}</p>
        </div>
      </div>
    </div>

    <div
      v-if="homeContent.showCouponStrip"
      class="mx-4 mb-6 rounded-sm border border-[var(--theme-accent)]/20 bg-white/70 px-4 py-3 text-[11px] tracking-[0.18em] text-[var(--theme-accent)]"
    >
      {{ homeContent.couponMessage }}
    </div>

    <div v-if="homeContent.showQuickActions" class="px-4 mb-8 grid gap-3 sm:grid-cols-2">
      <button
        v-for="action in homeContent.quickActions"
        :key="action.moduleId"
        class="rounded-sm border border-[var(--theme-primary)]/10 bg-white/80 p-4 text-left transition-all duration-500 hover:-translate-y-1 hover:shadow-lg"
        type="button"
        @click="router.push(`/brand/${brandId}${action.to}`)"
      >
        <div class="mb-3 text-[10px] tracking-[0.28em] text-[var(--theme-accent)]">
          {{ action.icon }}
        </div>
        <h3 class="mb-1 font-serif text-base text-[var(--theme-primary)]">{{ action.title }}</h3>
        <p class="text-[11px] leading-5 text-gray-500">{{ action.description }}</p>
      </button>
    </div>

    <!-- 茶品列表 (Synched with HTML Staggered Layout) -->
    <div v-if="homeContent.showProductGrid" class="px-4 pb-24 space-y-12">
      <!-- Item 1 -->
      <div 
        v-for="(sku, idx) in displaySkus" 
        :key="sku.id"
        class="flex gap-4 items-center"
        :class="{ 'flex-row-reverse': idx % 2 !== 0 }"
        @click="router.push(`/brand/${brandId}/product/${sku.id}`)"
      >
        <div class="w-1/2 aspect-[4/5] overflow-hidden bg-white p-2 shadow-sm relative transition-all duration-800 hover:-translate-y-1 hover:shadow-lg">
          <img :src="sku.coverUrl" class="w-full h-full object-cover grayscale-10 hover:grayscale-0 transition-all">
          <div 
            class="absolute top-0 p-2 text-[10px] text-[var(--theme-accent)] font-serif italic"
            :class="idx % 2 !== 0 ? 'right-0' : 'left-0'"
          >
            {{ ['壹', '贰', '叁', '肆'][idx] || idx + 1 }}
          </div>
        </div>
        <div class="w-1/2" :class="{ 'text-right': idx % 2 !== 0 }">
          <h3 class="font-serif text-lg mb-1">{{ sku.name }}</h3>
          <p class="text-[10px] text-gray-400 leading-relaxed mb-3 line-clamp-2">
            {{ sku.aiDescription || '一叶知秋，雅遇茶缘。' }}
          </p>
          <div class="text-[var(--theme-accent)] font-serif text-base">
            ¥ {{ sku.price || '860' }} 
            <span class="text-[10px] text-gray-400 font-sans">/ 礼献</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部导航 (Restored Zen Icons) -->
    <div class="fixed bottom-0 left-0 w-full h-14 nav-blur border-t border-[var(--theme-primary)]/5 flex items-center justify-around z-50 bg-paper/90 pb-safe">
      <div class="flex flex-col items-center gap-1 active">
        <div class="text-[var(--theme-primary)] text-base">🍵</div>
        <span class="text-[10px] font-serif tracking-tighter">寻茶</span>
      </div>
      <button
        class="flex flex-col items-center gap-1 transition-opacity"
        :class="moduleAvailability.showAiAction ? 'opacity-40' : 'opacity-20 cursor-not-allowed'"
        type="button"
        @click="navigateToBrandModule('/ai', moduleAvailability.showAiAction)"
      >
        <div class="text-[var(--theme-primary)] text-base">📜</div>
        <span class="text-[10px] font-serif tracking-tighter text-gray-400">茶经</span>
      </button>
      <button
        class="flex flex-col items-center gap-1 transition-opacity"
        :class="moduleAvailability.showLotteryAction ? 'opacity-40' : 'opacity-20 cursor-not-allowed'"
        type="button"
        @click="navigateToBrandModule('/lottery', moduleAvailability.showLotteryAction)"
      >
        <div class="text-[var(--theme-primary)] text-base">🧧</div>
        <span class="text-[10px] font-serif tracking-tighter text-gray-400">福礼</span>
      </button>
      <div class="flex flex-col items-center gap-1 opacity-40" @click="router.push('/user')">
        <div class="text-[var(--theme-primary)] text-base">👤</div>
        <span class="text-[10px] font-serif tracking-tighter text-gray-400">自省</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import { ensureBrandRouteState } from '@/core/runtime-config/brandRouteEntry'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'
import { createBrandHomeContent } from '@/core/runtime-config/brandHomeContent'
import { createRuntimePageEventTracker } from '@/core/events/runtimeEventTracker'

const route = useRoute()
const router = useRouter()
const brandStore = useBrandStore()
const brandId = computed(() => route.params.id)
const runtimePageEventTracker = createRuntimePageEventTracker()

watch(
  () => route.params.id,
  async (nextBrandId) => {
    const isReady = await ensureBrandRouteState({
      brandId: nextBrandId,
      brandStore
    })

    if (!isReady) return

    await runtimePageEventTracker.trackPageView({
      brandId: String(nextBrandId),
      pageKey: 'brand-home',
      routePath: route.fullPath,
      runtimeModules: brandStore.runtimeModules
    })
  },
  { immediate: true }
)

const displaySkus = computed(() => {
  // If store is empty, fall back to realistic mock to avoid "empty" feel
  if (brandStore.skus.length > 0) return brandStore.skus
  return [
    { id: 1, name: '武夷大红袍', coverUrl: 'https://images.unsplash.com/photo-1563911302283-d2bc129e7570?q=80&w=400&auto=format&fit=crop', price: '1280' },
    { id: 2, name: '极品白毫银针', coverUrl: 'https://images.unsplash.com/photo-1594631252845-29fc4cc8c792?q=80&w=400&auto=format&fit=crop', price: '860' }
  ]
})

const homeContent = computed(() =>
  createBrandHomeContent({
    brand: brandStore.brand,
    runtimeModules: brandStore.runtimeModules,
    skus: displaySkus.value
  })
)

const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))

const navigateToBrandModule = (modulePath, enabled) => {
  if (!enabled) return
  router.push(`/brand/${brandId.value}${modulePath}`)
}
</script>

<style scoped>
.page {
  position: relative;
  min-height: 100vh;
  overflow-x: hidden;
}
.active {
  color: var(--theme-primary);
}
</style>
