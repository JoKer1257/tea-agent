<template>
  <div class="min-h-screen bg-brand-bg flex flex-col items-center py-16 px-6 relative overflow-hidden">
    
    <!-- Background Decor -->
    <div class="absolute inset-0 bg-gradient-to-b from-primary/10 to-transparent pointer-events-none"></div>

    <!-- Success Icon -->
    <div class="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-lg mb-8 z-10 animate-scale-in">
      <van-icon name="success" size="40" color="#fff" />
    </div>

    <!-- Title -->
    <h2 class="text-[28px] font-bold text-text-main mb-3 z-10">你的茶礼已到账</h2>
    <p class="text-[16px] text-text-sub mb-12 text-center z-10">
      权益已绑定至手机尾号 {{ maskedPhone }}<br>
      你的专属茶味之旅，才刚刚开始
    </p>

    <!-- CTAs Stack -->
    <div class="w-full flex flex-col space-y-4 z-10 animate-fade-in-up">
      <app-button :type="giftModuleBlocked ? 'outline' : 'primary'" @click="goToMall">
        {{ giftModuleBlocked ? '茶礼商城暂未开放' : '去品牌商城' }}
      </app-button>
      <app-button type="secondary" @click="followWechat">关注公众号</app-button>
      <app-button type="outline" @click="getMemberBenefits">领取会员福利</app-button>
    </div>
    <p v-if="giftModuleBlocked" class="mt-4 text-[13px] text-text-sub text-center z-10">
      当前品牌还没有启用茶礼模块，商城入口会在开放后显示。
    </p>

  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFlowStore } from '@/stores/flow'
import { useBrandStore } from '@/stores/brand'
import { showToast } from 'vant'
import AppButton from '@/components/common/AppButton.vue'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'

const router = useRouter()
const flowStore = useFlowStore()
const brandStore = useBrandStore()
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const giftModuleBlocked = computed(
  () => brandStore.runtimeModules.length > 0 && !moduleAvailability.value.showGiftAction
)

const maskedPhone = computed(() => {
  const p = flowStore.userInfo.phone
  if (p && p.length === 11) {
    return p.substring(7)
  }
  return 'XXXX'
})

const goToMall = () => {
  if (giftModuleBlocked.value) {
    showToast('当前品牌尚未开放茶礼商城')
    return
  }
  showToast('正在打开品牌商城小程序...')
}

const followWechat = () => {
  showToast('请长按二维码关注公众号')
}

const getMemberBenefits = () => {
  showToast('会员福利已发放')
}
</script>

<style scoped>
.animate-scale-in {
  animation: scaleIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
}
@keyframes scaleIn {
  from { opacity: 0; transform: scale(0.5); }
  to { opacity: 1; transform: scale(1); }
}

.animate-fade-in-up {
  animation: fadeInUp 0.8s ease-out forwards;
  animation-delay: 0.2s;
  opacity: 0;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
