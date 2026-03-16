<template>
  <div class="user-page min-h-screen flex flex-col relative pb-32 bg-paper">
    <!-- Blank Space / Minimalist Header -->
    <div class="relative z-10 flex justify-end items-center px-6 pt-safe pt-6 mb-12">
      <!-- Settings Icon -->
      <button class="w-10 h-10 flex items-center justify-center text-[var(--theme-primary)] active:scale-95 transition-transform opacity-60">
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1">
          <path stroke-linecap="round" stroke-linejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      </button>
    </div>

    <!-- The Personal Archive (Portrait) -->
    <div class="relative z-10 flex flex-col items-center mb-16 px-8 animate-fade-in-up">
      <div class="relative mb-6 group cursor-pointer">
        <!-- Breathing cultural ring -->
        <div class="absolute -inset-2 rounded-full border border-[var(--theme-accent)]/60 border-r-transparent animate-slow-spin opacity-80" />
        
        <!-- Portrait -->
        <div class="w-20 h-20 rounded-full overflow-hidden bg-[var(--theme-primary)]/5 p-1">
          <img src="https://images.unsplash.com/photo-1544723795-3fb6469f5b39?auto=format&fit=crop&q=80&w=200" alt="Avatar" class="w-full h-full rounded-full object-cover">
        </div>
      </div>

      <h2 class="font-serif text-[24px] tracking-[0.2em] font-medium text-[var(--theme-primary)] mb-2">
        墨客·无尘
      </h2>
      <p class="font-body text-[11px] tracking-[0.2em] text-[var(--theme-text-sub)] opacity-60">
        相识 <span class="font-serif text-[16px] text-[var(--theme-accent)] mx-1">拾肆</span> 盏茶的光阴
      </p>
    </div>

    <!-- Order Stats (Shan Shui Staggered/Minimal) -->
    <div class="relative z-10 flex justify-center w-full max-w-[320px] mx-auto mb-16 gap-16 font-serif animate-fade-in-up" style="animation-delay: 0.1s;">
      <div class="flex flex-col items-center cursor-pointer group">
        <span class="text-[26px] text-[var(--theme-primary)] mb-1 group-hover:text-[var(--theme-accent)] transition-colors">贰</span>
        <span class="text-[10px] text-[var(--theme-text-sub)] tracking-[0.2em] opacity-80 uppercase">Brewing</span>
      </div>
      <div class="w-px h-10 bg-[var(--theme-primary)]/5 rotate-[15deg]"></div>
      <div class="flex flex-col items-center cursor-pointer group">
        <span class="text-[26px] text-[var(--theme-primary)] mb-1 group-hover:text-[var(--theme-accent)] transition-colors">拾</span>
        <span class="text-[10px] text-[var(--theme-text-sub)] tracking-[0.2em] opacity-80 uppercase">Collected</span>
      </div>
    </div>

    <!-- Navigation List (Ultra Minimal Lines) -->
    <div class="relative z-10 px-10 w-full max-w-[480px] mx-auto animate-fade-in-up" style="animation-delay: 0.2s;">
      <div class="flex flex-col space-y-2">
        <div 
          v-for="(item, idx) in menuItems" :key="idx"
          class="flex items-center justify-between py-5 border-b border-[var(--theme-primary)]/5 cursor-pointer group hover:bg-[var(--theme-accent)]/5 transition-all px-2 -mx-2"
          @click="$router.push(item.path)"
        >
          <div class="flex items-center gap-6">
            <span class="text-[var(--theme-primary)] opacity-40 group-hover:opacity-100 transition-opacity">
              <component :is="item.icon" />
            </span>
            <span class="font-serif text-[15px] tracking-[0.15em] text-[var(--theme-primary)]">
              {{ item.title }}
            </span>
          </div>
          <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1" class="text-[var(--theme-text-sub)] opacity-20 group-hover:translate-x-1 group-hover:opacity-100 transition-all">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup>
import { computed, h } from 'vue'
import { useBrandStore } from '@/stores/brand'
import { createUserMenuItems } from './userMenuState'

const iconTicket = () => h('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': 1.2 }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z' })
])
const iconBox = () => h('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': 1.2 }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4' })
])
const iconHeart = () => h('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': 1.2 }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z' })
])
const iconMap = () => h('svg', { width: 22, height: 22, fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', 'stroke-width': 1.2 }, [
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z' }),
  h('path', { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M15 11a3 3 0 11-6 0 3 3 0 016 0z' })
])

const brandStore = useBrandStore()

const baseMenuItems = [
  { title: '我的票券', icon: iconTicket, path: '/coupons' },
  { title: '私属订单', icon: iconBox, path: '#' },
  { title: '雅集珍藏', icon: iconHeart, path: '#' },
  { title: '投递函址', icon: iconMap, path: '#' }
]

const menuItems = computed(() =>
  createUserMenuItems({
    menuItems: baseMenuItems.map((item) => ({
      ...item,
      requiresModule: item.path === '/coupons' ? 'gift' : undefined
    })),
    runtimeModules: brandStore.runtimeModules
  })
)
</script>

<style scoped>
.animate-slow-spin {
  animation: spin 18s linear infinite;
}
.animate-slow-spin-reverse {
  animation: spin 24s linear infinite reverse;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  opacity: 0;
  animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
