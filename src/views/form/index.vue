<template>
  <div class="min-h-screen bg-brand-bg flex flex-col items-center py-12 px-6">
    <template v-if="giftModuleBlocked">
      <div class="flex-1 flex flex-col items-center justify-center text-center gap-4 max-w-[320px]">
        <h2 class="text-[24px] font-bold text-text-main">茶礼领取暂未开放</h2>
        <p class="text-[14px] leading-7 text-text-sub">
          当前品牌还没有启用茶礼模块，暂时无法继续填写领取信息。
        </p>
        <app-button type="outline" @click="router.back()">返回上一页</app-button>
      </div>
    </template>
    <template v-else>
    
    <!-- Header Icon -->
    <div class="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-md mb-6 animate-bounce">
      <van-icon name="gift-o" size="32" color="var(--color-primary)" />
    </div>

    <!-- Title -->
    <h2 class="text-[24px] font-bold text-text-main mb-2">填写信息领取茶礼</h2>
    <p class="text-[14px] text-text-sub mb-8 text-center">
      您抽中了 <span class="text-accent font-bold">{{ flowStore.lotteryResult.prizeName || '精美茶礼' }}</span><br>
      权益将发放至您的账户。
    </p>

    <!-- Form Container -->
    <app-card customClass="w-full flex-col space-y-4 mb-10 animate-fade-in-up">
      <!-- Phone Input -->
      <div class="flex flex-col">
        <label class="text-[14px] text-text-main font-medium mb-2">手机号</label>
        <div class="w-full h-[48px] bg-gray-50 rounded-[12px] border border-gray-200 flex items-center px-4 focus-within:border-primary transition-colors">
          <input 
            type="tel" 
            v-model="phone" 
            placeholder="请输入手机号" 
            class="w-full bg-transparent outline-none text-[16px] text-text-main placeholder-gray-400"
            maxlength="11"
          />
        </div>
      </div>

      <!-- Code Input (Mock) -->
      <div class="flex flex-col">
        <label class="text-[14px] text-text-main font-medium mb-2">验证码</label>
        <div class="w-full flex space-x-2">
          <div class="flex-1 h-[48px] bg-gray-50 rounded-[12px] border border-gray-200 flex items-center px-4 focus-within:border-primary transition-colors">
            <input 
              type="number" 
              v-model="code" 
              placeholder="请输入验证码" 
              class="w-full bg-transparent outline-none text-[16px] text-text-main placeholder-gray-400"
              maxlength="6"
            />
          </div>
          <button class="h-[48px] px-4 rounded-[12px] bg-primary/10 text-primary font-medium text-[14px] active:scale-95 transition-transform">
            获取
          </button>
        </div>
      </div>
    </app-card>

    <!-- Submit CTA -->
    <div class="w-full flex justify-center mt-auto pb-8">
      <app-button @click="submitForm" :disabled="!isFormValid">立即领取</app-button>
    </div>
    </template>

  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useFlowStore } from '@/stores/flow'
import { useBrandStore } from '@/stores/brand'
import AppCard from '@/components/common/AppCard.vue'
import AppButton from '@/components/common/AppButton.vue'
import { createBrandModuleAvailability } from '@/core/runtime-config/brandModuleAvailability'
import { createRuntimePageEventTracker } from '@/core/events/runtimeEventTracker'

const router = useRouter()
const flowStore = useFlowStore()
const brandStore = useBrandStore()
const runtimeEventTracker = createRuntimePageEventTracker()

const phone = ref('')
const code = ref('')
const moduleAvailability = computed(() => createBrandModuleAvailability(brandStore.runtimeModules))
const giftModuleBlocked = computed(
  () => brandStore.runtimeModules.length > 0 && !moduleAvailability.value.showGiftAction
)

const isFormValid = computed(() => {
  return phone.value.length === 11 && code.value.length >= 4
})

const submitForm = () => {
  if (giftModuleBlocked.value) return
  console.log('Submitting form:', { phone: phone.value, code: code.value })
  if (!isFormValid.value) {
    console.warn('Form is invalid')
    return
  }
  
  // Save phone
  flowStore.setPhone(phone.value)
  runtimeEventTracker.trackBusinessEvent({
    brandId: String(brandStore.brandId ?? ''),
    channel: 'gift',
    eventName: 'coupon_claim',
    page: '/form',
    properties: {
      codeLength: code.value.length,
      phoneTail: phone.value.slice(-4)
    },
    runtimeModules: brandStore.runtimeModules
  }).catch(() => {
    // Keep claim flow available even when telemetry upload fails.
  })
  console.log('Navigating to /conversion')
  
  // In real life, submit to backend POST /api/v1/users/bind
  
  // Proceed to final conversion
  router.push('/conversion').catch(err => {
    console.error('Navigation error:', err)
  })
}
</script>

<style scoped>
.animate-fade-in-up {
  animation: fadeInUp 0.6s ease-out forwards;
}
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
