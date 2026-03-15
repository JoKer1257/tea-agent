<template>
  <div class="page active relative overflow-hidden bg-paper" id="landing-page">
    <!-- Landing Overlay (Vignette) -->
    <div class="landing-overlay"></div>

    <!-- Cloud Layer -->
    <div class="cloud-container" :class="{ 'clouds-parted': isParted }">
      <div class="cloud-inner"></div>
    </div>

    <!-- Top Branding -->
    <div class="fixed top-0 left-0 w-full z-50 px-5 py-6 flex justify-between items-start transition-opacity duration-700" :class="{ 'opacity-0': isParted && !isTransitioning }">
      <div class="flex flex-col gap-1">
        <div class="border-2 border-[var(--theme-accent)] text-[var(--theme-accent)] font-bold text-base px-1 py-0.5 inline-block shadow-[2px_2px_0_rgba(188,97,30,0.1)]">
          山水
        </div>
        <div class="text-[10px] tracking-[0.3em] text-gray-500 uppercase mt-1">SHAN SHUI TEA</div>
      </div>
      <div class="text-[var(--theme-primary)] flex flex-col items-end">
        <span class="text-xs tracking-tighter">丙午年 · 春季</span>
        <div class="w-10 h-[1px] bg-[var(--theme-primary)] mt-1 opacity-40"></div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="h-screen flex flex-col justify-center px-5 relative z-20">
      <!-- Background Vertical Text -->
      <div class="absolute right-[-15%] top-1/4 text-[25vh] font-serif text-[var(--theme-primary)]/5 select-none pointer-events-none vertical-text">
        品茗
      </div>

      <!-- Main Title (Vertical) -->
      <div class="z-20 fade-in-blur" style="animation-delay: 0.3s">
        <h1 class="flex flex-row-reverse gap-6 items-start">
          <span class="text-3xl font-serif vertical-text py-3 border-r border-[var(--theme-accent)]/20">
            浮生半日<span class="text-gradient">闲</span>
          </span>
          <span class="text-xs font-light text-gray-500 vertical-text tracking-[0.8em] pt-16">
            静听群山草木心
          </span>
        </h1>
      </div>

      <!-- Center Image Card (Traditional Frame) -->
      <div class="relative z-10 w-full mt-10 flex justify-center fade-in-blur" style="animation-delay: 0.6s">
        <div class="w-[180px] h-[220px] relative transition-all duration-700">
          <div class="absolute -inset-2 border border-[var(--theme-primary)]/10"></div>
          <div class="w-full h-full overflow-hidden shadow-xl bg-white p-2">
            <img 
              src="https://images.unsplash.com/photo-1576092762791-dd9e2220abd1?q=80&w=600&auto=format&fit=crop"
              class="w-full h-full object-cover grayscale-20 hover:grayscale-0 transition-all duration-1000" 
              alt="茶道意境"
            >
            <div class="absolute bottom-4 right-4 text-[9px] text-white bg-[var(--theme-primary)]/80 px-2 py-2 nav-blur">
              <span class="block border-b border-white/20 pb-1 mb-1">产地：云雾深处</span>
              <span class="block">经纬：29.12N / 110.45E</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Action Button -->
      <div class="mt-12 flex justify-center fade-in-blur" style="animation-delay: 0.9s">
        <button 
          @click="handleEnter"
          class="relative py-3 px-10 border border-[var(--theme-primary)] overflow-hidden tea-btn-shine group active:scale-95 transition-all"
        >
          <span class="relative z-10 text-[var(--theme-primary)] group-hover:text-white transition-colors duration-500 tracking-[1em] text-sm md:text-xs">
            入席
          </span>
          <div class="absolute inset-0 bg-[var(--theme-primary)] -translate-x-full group-hover:translate-x-0 transition-transform duration-700"></div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isParted = ref(false)
const isTransitioning = ref(false)

onMounted(() => {
  // Sync with HTML window.load logic (initial cloud show)
  // No-op here as CSS handles initial state, but can adds subtle fade
})

const handleEnter = () => {
  isParted.value = true
  isTransitioning.value = true
  
  // Transition after cloud parting animation completes (2s in HTML)
  setTimeout(() => {
    router.push('/brand/1')
  }, 2000)
}
</script>

<style scoped>
#landing-page {
  background-image: url("https://images.unsplash.com/photo-1546852199-2d8e8c531631?q=80&w=1200&auto=format&fit=crop");
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
}

.landing-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at center, transparent 60%, rgba(36, 57, 42, 0.2) 100%);
  z-index: 10;
  pointer-events: none;
}

/* Page specific animation handling */
.page {
  width: 100%;
  height: 100vh;
  transition: all 0.8s ease-in-out;
}
</style>
