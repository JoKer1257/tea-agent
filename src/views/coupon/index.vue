<template>
  <div class="coupon-page min-h-screen pb-16" :style="brandStore.themeVars">
    <template v-if="giftModuleBlocked">
      <div class="min-h-screen flex flex-col items-center justify-center px-8 text-center gap-4">
        <p class="font-heading text-[18px] tracking-[0.2em] text-[var(--theme-text-main)]">茶礼券暂未开放</p>
        <p class="font-body text-[13px] leading-7 text-[var(--theme-text-sub)]">
          当前品牌还没有启用茶礼模块，券包与发放权益会在开放后展示。
        </p>
        <button
          class="px-5 py-3 border border-[var(--theme-text-main)]/12 text-[var(--theme-text-main)] active:scale-95 transition-transform"
          type="button"
          @click="router.back()"
        >
          返回上一页
        </button>
      </div>
    </template>
    <template v-else>

    <!-- 顶部导航 -->
    <div class="flex items-center gap-3 px-5 pt-safe-top pt-4 pb-4 border-b border-[var(--theme-text-main)]/5">
      <button
        @click="router.back()"
        class="w-10 h-10 flex items-center justify-center -ml-1 text-[var(--theme-text-main)] active:scale-95 transition-transform cursor-pointer"
      >
        <svg width="22" height="22" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <span class="font-heading text-[14px] tracking-[0.25em] text-[var(--theme-text-main)]">我的券</span>
    </div>

    <!-- 加载中 -->
    <div v-if="isLoading" class="flex flex-col items-center justify-center py-24 gap-4">
      <div class="w-8 h-8 rounded-full border border-[var(--theme-accent)]/20 border-t-[var(--theme-accent)] animate-spin" />
      <p class="font-body text-[12px] tracking-widest text-[var(--theme-text-sub)]">加载中...</p>
    </div>

    <!-- 空状态 -->
    <div v-else-if="!coupons.length" class="flex flex-col items-center justify-center py-24 gap-4">
      <div class="w-16 h-16 rounded-full bg-[var(--theme-text-main)]/5 flex items-center justify-center">
        <svg class="w-7 h-7 text-[var(--theme-text-sub)]/40" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M16.5 6v.75m0 3v.75m0 3v.75m0 3V18m-9-5.25h5.25M7.5 15h3M3.375 5.25c-.621 0-1.125.504-1.125 1.125v3.026a2.999 2.999 0 010 5.198v3.026c0 .621.504 1.125 1.125 1.125h17.25c.621 0 1.125-.504 1.125-1.125v-3.026a3 3 0 010-5.198V6.375c0-.621-.504-1.125-1.125-1.125H3.375z" />
        </svg>
      </div>
      <p class="font-heading text-[13px] tracking-widest text-[var(--theme-text-sub)]">暂无优惠券</p>
      <p class="font-body text-[12px] text-[var(--theme-text-sub)]/60">参与抽奖可获得专属优惠券</p>
    </div>

    <!-- 券列表 -->
    <div v-else class="px-5 py-5 space-y-4">
      <div
        v-for="coupon in coupons"
        :key="coupon.id"
        class="coupon-card relative overflow-hidden rounded-2xl border"
        :class="coupon.status === 'unused'
          ? 'bg-white border-[var(--theme-accent)]/20'
          : 'bg-[var(--theme-text-main)]/3 border-[var(--theme-text-main)]/8 opacity-60'"
      >
        <!-- 左侧装饰条 -->
        <div
          class="absolute left-0 top-0 bottom-0 w-1 rounded-l-2xl"
          :class="coupon.status === 'unused' ? 'bg-[var(--theme-accent)]' : 'bg-[var(--theme-text-main)]/20'"
        />

        <div class="pl-5 pr-4 py-5 flex items-center gap-4">
          <!-- 金额/折扣 -->
          <div class="flex-shrink-0 text-center w-16">
            <div
              class="font-heading text-[28px] font-medium leading-none"
              :class="coupon.status === 'unused' ? 'text-[var(--theme-accent)]' : 'text-[var(--theme-text-sub)]'"
            >
              <span v-if="coupon.coupon_type === 'percent'">{{ coupon.value * 10 }}<span class="text-[16px]">折</span></span>
              <span v-else>¥<span>{{ coupon.value }}</span></span>
            </div>
            <div class="font-body text-[10px] text-[var(--theme-text-sub)] mt-1 tracking-widest">
              {{ coupon.coupon_type === 'fixed' && coupon.min_amount ? `满${coupon.min_amount}可用` : '无门槛' }}
            </div>
          </div>

          <!-- 分割线 -->
          <div class="w-[1px] h-12 bg-[var(--theme-text-main)]/8 flex-shrink-0" />

          <!-- 券信息 -->
          <div class="flex-1 min-w-0">
            <div class="font-heading text-[15px] text-[var(--theme-text-main)] mb-1 truncate">{{ coupon.name }}</div>
            <div class="font-body text-[11px] text-[var(--theme-text-sub)]">
              有效期至 {{ formatDate(coupon.expire_at) }}
            </div>
          </div>

          <!-- 状态标签 -->
          <div class="flex-shrink-0">
            <span
              v-if="coupon.status === 'unused'"
              class="px-3 py-1.5 bg-[var(--theme-accent)] text-white font-body text-[11px] tracking-widest rounded-full cursor-pointer active:scale-95 transition-transform"
            >立即使用</span>
            <span
              v-else-if="coupon.status === 'used'"
              class="font-heading text-[11px] tracking-widest text-[var(--theme-text-sub)]/50"
            >已使用</span>
            <span
              v-else
              class="font-heading text-[11px] tracking-widest text-[var(--theme-text-sub)]/50"
            >已过期</span>
          </div>
        </div>

        <!-- 券码（点击展开） -->
        <div v-if="coupon.status === 'unused'" class="mx-5 mb-4 px-4 py-2.5 bg-[var(--theme-text-main)]/3 rounded-xl flex items-center justify-between">
          <span class="font-mono text-[13px] text-[var(--theme-text-sub)] tracking-widest">{{ coupon.code }}</span>
          <button
            @click="copyCode(coupon.code)"
            class="font-body text-[11px] text-[var(--theme-accent)] cursor-pointer"
          >复制</button>
        </div>
      </div>
    </div>
    </template>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'

const router = useRouter()
const brandStore = useBrandStore()

const coupons = ref([])
const isLoading = ref(true)
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const giftModuleBlocked = computed(
  () => brandStore.runtimeModules.length > 0 && !moduleAvailability.value.showGiftAction
)

onMounted(async () => {
  if (giftModuleBlocked.value) {
    isLoading.value = false
    return
  }
  try {
    const res = await fetch('/api/v1/coupons')
    if (res.ok) {
      const data = await res.json()
      coupons.value = data.items || data || []
    }
  } catch {
    if (import.meta.env.DEV) {
      coupons.value = [
        { id: 1, name: '凝霭 尝鲜体验券', code: 'YJ2024ABCD', coupon_type: 'percent', value: 0.7, min_amount: null, status: 'unused', expire_at: '2025-12-31T23:59:59' },
        { id: 2, name: '品牌通用优惠券', code: 'YJ2024EFGH', coupon_type: 'fixed', value: 20, min_amount: 199, status: 'used', expire_at: '2024-06-30T23:59:59' }
      ]
    }
  } finally {
    isLoading.value = false
  }
})

const formatDate = (dateStr) => {
  if (!dateStr) return '—'
  return new Date(dateStr).toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code)
  } catch { /* 降级不处理 */ }
}
</script>

<style scoped>
.pt-safe-top {
  padding-top: max(16px, env(safe-area-inset-top));
}
</style>
