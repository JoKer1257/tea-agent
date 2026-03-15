<template>
  <div class="min-h-screen flex flex-col items-center justify-center" :style="{ backgroundColor: 'var(--theme-bg)' }">
    <div class="w-12 h-12 rounded-full border border-[var(--theme-accent)]/20 border-t-[var(--theme-accent)] animate-spin mb-6" />
    <p class="font-heading text-[13px] tracking-[0.3em] text-[var(--theme-text-sub)]">正在为您准备...</p>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBrandStore } from '@/stores/brand'

const route = useRoute()
const router = useRouter()
const brandStore = useBrandStore()

onMounted(async () => {
  const { bid, sid, sn } = route.query

  if (!bid) {
    router.replace('/welcome')
    return
  }

  const ok = await brandStore.scanQrCode(bid, sid, sn)
  if (ok) {
    const dest = sid ? `/brand/${bid}?sku=${sid}` : `/brand/${bid}`
    router.replace(dest)
  } else {
    router.replace('/welcome')
  }
})
</script>
