<template>
  <div class="coupons-page min-h-screen flex flex-col relative pb-32 bg-paper">
    <template v-if="couponCenterBlocked">
      <div class="min-h-screen flex flex-col items-center justify-center px-8 text-center gap-4">
        <p class="font-serif text-[22px] tracking-[0.18em] text-[var(--theme-primary)]">票券中心暂未开放</p>
        <p class="text-sm leading-7 text-[var(--theme-text-sub)]">
          当前品牌还没有启用茶礼模块，我的票券入口会在开放后恢复显示。
        </p>
        <button
          class="px-5 py-3 border border-[var(--theme-primary)]/12 text-[var(--theme-primary)] active:scale-95 transition-transform"
          type="button"
          @click="$router.back()"
        >
          返回上一页
        </button>
      </div>
    </template>
    <template v-else>
    <!-- Header (Sutra Style) -->
    <div class="relative z-10 flex justify-between items-center px-6 pt-safe pt-6 mb-12 border-b border-[var(--theme-primary)]/5 pb-4 nav-blur sticky top-0">
      <button @click="$router.push('/user')" class="text-[var(--theme-primary)] active:scale-95 transition-transform">
        <svg width="24" height="24" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <div class="font-serif text-[15px] tracking-[0.2em] text-[var(--theme-primary)]">
        我的票券
      </div>
      <div class="w-10"></div>
    </div>

    <!-- Tab Selection -->
    <div class="flex justify-center gap-16 mb-10 px-6 font-serif text-[15px] tracking-widest relative">
      <button @click="activeTab = 'unused'" :class="activeTab === 'unused' ? 'text-[var(--theme-primary)]' : 'text-[var(--theme-text-sub)]/50'">待使用</button>
      <button @click="activeTab = 'used'" :class="activeTab === 'used' ? 'text-[var(--theme-primary)]' : 'text-[var(--theme-text-sub)]/50'">已核销</button>
      <!-- Accent line -->
      <div class="absolute bottom-[-12px] w-6 h-[2px] bg-[var(--theme-accent)] transition-all duration-500 ease-in-out" :class="activeTab === 'unused' ? 'translate-x-[-42px]' : 'translate-x-[42px]'" />
    </div>

    <!-- Vouchers List (Shan Shui Editorial) -->
    <div class="px-8 flex flex-col gap-8 w-full max-w-[480px] mx-auto">
      <transition-group name="fade" tag="div" class="space-y-8">
        <div 
          v-for="coupon in filteredCoupons" 
          :key="coupon.id"
          class="voucher-card relative w-full flex border border-[var(--theme-primary)]/10 bg-white/40 hover:bg-white transition-all duration-300 group cursor-pointer"
          @click="showDetail(coupon)"
        >
          <!-- Left Column (Cultural Stamp Feel) -->
          <div class="relative w-[100px] flex flex-col items-center justify-center border-r border-dashed border-[var(--theme-primary)]/10 py-6" 
               :class="coupon.status === 'unused' ? 'text-[var(--theme-primary)]' : 'text-[var(--theme-text-sub)] opacity-40'">
            <div class="font-serif text-[28px] tracking-[0.1em]">{{ coupon.amount }}</div>
            <div class="text-[9px] tracking-[0.3em] font-serif uppercase mt-1">Ticket</div>
          </div>

          <!-- Right Information -->
          <div class="relative flex-1 p-6 flex flex-col justify-between">
            <div class="mb-4">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-[10px] text-[var(--theme-accent)] font-serif border border-[var(--theme-accent)]/30 px-1">壹</span>
                <h3 class="font-serif text-[16px] text-[var(--theme-primary)] tracking-wide" :class="{'opacity-50 line-through': coupon.status === 'used'}">
                  {{ coupon.title }}
                </h3>
              </div>
              <p class="font-body text-[11px] text-[var(--theme-text-sub)] leading-relaxed">
                {{ coupon.desc }}
              </p>
            </div>

            <div class="flex justify-between items-end">
              <span class="text-[10px] font-body text-[var(--theme-text-sub)] opacity-50">至：{{ coupon.expiry }}</span>
              <!-- Chop Stamp Result -->
              <div v-if="coupon.status === 'unused'" class="w-8 h-8 rounded-full border border-[var(--theme-accent)]/20 animate-pulse-slow flex items-center justify-center text-[var(--theme-accent)] opacity-60">
                <i class="fa fa-leaf text-[10px]"></i>
              </div>
            </div>
          </div>
        </div>
      </transition-group>
    </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useBrandStore } from '@/stores/brand'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'

const activeTab = ref('unused')
const brandStore = useBrandStore()
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const couponCenterBlocked = computed(
  () => brandStore.runtimeModules.length > 0 && !moduleAvailability.value.showCouponCenter
)

const coupons = [
  { id: 1, type: 'experiential', amount: '七折', condition: '无门槛', title: '【凝霭】专属体验券', desc: '限购大师手制凝霭高山云雾茶一罐，品味高山雪韵。', expiry: '2026.04.15', status: 'unused' },
  { id: 2, type: 'discount', amount: '贰拾', condition: '满199可用', title: '全品类品鉴券', desc: '适用于除限定茶器外的所有常规茶品。', expiry: '2026.05.01', status: 'unused' },
  { id: 3, type: 'discount', amount: '伍拾', condition: '满399可用', title: '茶缘新客礼', desc: '新客专享，领略东方雅鉴全线风采。', expiry: '2026.02.01', status: 'used' },
]

const filteredCoupons = computed(() => {
  return coupons.filter(c => c.status === activeTab.value)
})

const showDetail = (coupon) => {
  // Navigation to detail could be here
}
</script>

<style scoped>
/* CSS Mask Trick for Antique Voucher scalloped edges */
.voucher-bg {
  mask-image: radial-gradient(circle at top left, transparent 6px, black 7px),
              radial-gradient(circle at top right, transparent 6px, black 7px),
              radial-gradient(circle at bottom left, transparent 6px, black 7px),
              radial-gradient(circle at bottom right, transparent 6px, black 7px);
  mask-position: top left, top right, bottom left, bottom right;
  mask-size: 51% 51%;
  mask-repeat: no-repeat;
  
  -webkit-mask-image: radial-gradient(circle at top left, transparent 6px, black 7px),
                      radial-gradient(circle at top right, transparent 6px, black 7px),
                      radial-gradient(circle at bottom left, transparent 6px, black 7px),
                      radial-gradient(circle at bottom right, transparent 6px, black 7px);
  -webkit-mask-position: top left, top right, bottom left, bottom right;
  -webkit-mask-size: 51% 51%;
  -webkit-mask-repeat: no-repeat;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.5s ease;
}
.fade-up-enter-from {
  opacity: 0;
  transform: translateY(15px);
}
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(-15px);
}
</style>
