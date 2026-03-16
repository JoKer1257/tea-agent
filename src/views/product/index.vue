<template>
  <div class="product-page min-h-screen pb-28 bg-paper">

    <!-- ===== Hero 产品大图 ===== -->
    <div class="relative w-full h-[58vh] overflow-hidden">
      <div
        class="absolute inset-0 bg-cover bg-center transition-opacity duration-1000"
        :style="{ backgroundImage: `url(${sku?.coverUrl})` }"
      />
      <!-- Dark gradient overlay for depth -->
      <div class="absolute inset-0 bg-gradient-to-t from-[var(--theme-bg)] via-transparent to-[var(--theme-primary)]/10" />

      <!-- Back Button -->
      <div class="absolute top-0 left-0 right-0 flex justify-between items-center px-5 pt-safe-top pt-4 z-20">
        <button
          @click="router.back()"
          class="w-10 h-10 flex items-center justify-center rounded-full text-white/90 backdrop-blur-md bg-black/10 active:scale-95 transition-transform"
        >
          <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
    </div>

    <!-- ===== 产品信息 (Shan Shui Refined) ===== -->
    <div class="relative z-10 px-8 -mt-6">
      <!-- Background Scroll Title -->
      <div class="absolute right-[-5%] top-10 text-[10vh] font-serif text-[var(--theme-primary)]/5 select-none pointer-events-none vertical-text">
        {{ sku?.name?.split('·')[1] || '灵感' }}
      </div>

      <!-- Identity -->
      <div class="mb-8">
        <div class="flex items-center gap-3 mb-4">
          <div class="w-8 h-[1px] bg-[var(--theme-accent)] opacity-40"></div>
          <span class="text-[11px] tracking-[0.4em] text-[var(--theme-accent)] font-serif">{{ categoryLabel }}</span>
        </div>
        <h1 class="font-serif text-[32px] font-medium text-[var(--theme-primary)] leading-tight mb-3">
          {{ sku?.name }}
        </h1>
        <p class="font-body text-[13px] tracking-[0.15em] text-[var(--theme-text-sub)]">
          {{ sku?.origin }} · 核心小产区
        </p>
      </div>

      <!-- Stats / Cultural Markers -->
      <div class="flex gap-4 mb-10 overflow-x-auto no-scrollbar">
        <div 
          v-for="tag in sku?.flavorTags" 
          :key="tag"
          class="flex-shrink-0 px-4 py-1.5 border border-[var(--theme-primary)]/10 bg-white/40 text-[12px] font-serif tracking-widest text-[var(--theme-primary)]"
        >
          {{ tag }}
        </div>
      </div>

      <!-- Detail Tabs (Classic Style) -->
      <div class="flex gap-10 mb-8 border-b border-[var(--theme-primary)]/5 pb-2">
        <button
          v-for="(tab, idx) in tabs"
          :key="idx"
          @click="activeTab = idx"
          class="relative font-serif text-[15px] tracking-[0.1em] transition-all duration-300"
          :class="activeTab === idx ? 'text-[var(--theme-primary)] font-bold scale-105' : 'text-[var(--theme-text-sub)]/50'"
        >
          {{ tab }}
          <div 
            class="absolute -bottom-[9px] left-0 w-full h-[2px] bg-[var(--theme-accent)] transition-all duration-300"
            :class="activeTab === idx ? 'scale-x-100 opacity-60' : 'scale-x-0 opacity-0'"
          ></div>
        </button>
      </div>

      <!-- Tab Content -->
      <div class="min-h-[200px] pb-12">
        <transition name="fade" mode="out-in">
          <!-- 品鉴 (Sutra Style Description) -->
          <div v-if="activeTab === 0" key="0" class="space-y-6">
            <p class="font-body text-[15px] leading-[2.4] text-[var(--theme-text-main)]/80 text-justify tracking-wide indent-8">
              {{ sku?.aiDescription || '此道佳茗，经由资深茶师监制，十二道手工工序层层历练，方得其岩骨花香之灵魂。' }}
            </p>
          </div>

          <!-- 溯源 (Archive Style) -->
          <div v-else-if="activeTab === 1" key="1" class="space-y-6">
            <template v-if="moduleAvailability.showTraceInfo">
              <div 
                v-for="item in [
                  { l: '产地', v: sku?.origin || '武夷核心产区' },
                  { l: '批号', v: sku?.traceInfo?.batch_no || '—' },
                  { l: '茶园', v: sku?.traceInfo?.farm_name || '直属标准茶园馆' }
                ]"
                class="flex justify-between items-center border-b border-dashed border-[var(--theme-primary)]/10 pb-3"
              >
                <span class="font-serif text-[12px] text-[var(--theme-text-sub)]">{{ item.l }}</span>
                <span class="font-body text-[14px] text-[var(--theme-primary)] tracking-wider">{{ item.v }}</span>
              </div>
            </template>
            <p v-else class="font-body text-[14px] leading-[2.2] text-[var(--theme-text-sub)]">
              当前品牌还没有启用溯源模块，后续开放后会展示批次、茶园和产区信息。
            </p>
          </div>

          <!-- 冲泡 (Guide Style) -->
          <div v-else key="2" class="grid grid-cols-3 gap-4">
            <div 
              v-for="item in brewGuide" 
              class="flex flex-col items-center p-4 bg-white/30 border border-[var(--theme-primary)]/5"
            >
              <component :is="item.icon" class="w-5 h-5 text-[var(--theme-accent)] mb-3 opacity-60" />
              <div class="text-[10px] text-[var(--theme-text-sub)] mb-1">{{ item.label }}</div>
              <div class="text-[13px] font-serif text-[var(--theme-primary)]">{{ item.value }}</div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- ===== Bottom Action ===== -->
    <div class="fixed bottom-0 left-0 right-0 p-6 bg-paper/90 nav-blur border-t border-[var(--theme-primary)]/5 z-40">
      <div class="flex gap-4 max-w-[500px] mx-auto">
        <app-button
          v-if="moduleAvailability.showAiAction"
          class="flex-1"
          type="outline"
          @click="router.push(`/brand/${brandId}/ai`)"
        >
          书房咨询
        </app-button>
        <app-button class="flex-1" :type="moduleAvailability.showGiftAction ? 'primary' : 'outline'">
          {{ moduleAvailability.showGiftAction ? '结缘此茶' : '茶礼功能暂未开放' }}
        </app-button>
      </div>
      <p
        v-if="!moduleAvailability.showGiftAction"
        class="mt-3 text-center text-[12px] text-[var(--theme-text-sub)]/70"
      >
        当前品牌还没有启用茶礼模块，暂时无法直接在线结缘。
      </p>
    </div>

  </div>
</template>

<script setup>
import { ref, computed, h, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import { ensureBrandRouteState } from '@/core/runtime-config/brandRouteEntry'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'

const route = useRoute()
const router = useRouter()
const brandStore = useBrandStore()

const brandId = computed(() => route.params.id)
const skuId = computed(() => Number(route.params.skuId))
const sku = computed(() => brandStore.skus.find(s => s.id === skuId.value))

watch(
  () => [route.params.id, route.params.skuId],
  async ([nextBrandId, nextSkuId]) => {
    await ensureBrandRouteState({
      brandId: nextBrandId,
      brandStore,
      skuId: nextSkuId
    })
  },
  { immediate: true }
)

const tabs = ['品鉴', '溯源', '冲泡']
const activeTab = ref(0)

const categoryMap = {
  green: '绿茶', black: '红茶', white: '白茶',
  dark: '黑茶', oolong: '乌龙茶', puer: '普洱',
  yellow: '黄茶', flower: '花茶'
}
const categoryLabel = computed(() => sku.value ? (categoryMap[sku.value.category] || sku.value.category) : '')
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))

// 简易 SVG 图标（内联避免额外依赖）
const TempIcon = { render: () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '1.5' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z' })
]) }
const TimeIcon = { render: () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '1.5' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z' })
]) }
const RatioIcon = { render: () => h('svg', { fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': '1.5' }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625z' })
]) }

const brewGuide = computed(() => {
  const bp = sku.value?.brewParams || {}
  return [
    { label: '水温', value: bp.water_temp ? `${bp.water_temp}°C` : '90 - 95°C', icon: TempIcon },
    { label: '时间', value: bp.time_sec ? `${bp.time_sec} 秒` : '45 秒', icon: TimeIcon },
    { label: '茶水比', value: bp.ratio || '1 : 15', icon: RatioIcon }
  ]
})
</script>

<style scoped>
.pt-safe-top {
  padding-top: max(16px, env(safe-area-inset-top));
}
.tab-fade-enter-active, .tab-fade-leave-active {
  transition: opacity 0.3s ease;
}
.tab-fade-enter-from, .tab-fade-leave-to {
  opacity: 0;
}
</style>
