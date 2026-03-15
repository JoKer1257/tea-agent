<template>
  <div class="page relative h-screen" id="landing-page">
    <!-- 茶山背景 -->
    <div class="absolute inset-0 bg-cover bg-center" style="background-image: url('https://images.unsplash.com/photo-1565303003733-a4a0a1ba34b7?q=80&w=1200&auto=format&fit=crop'); background-attachment: fixed;"></div>
    
    <!-- 暗角效果 -->
    <div class="absolute inset-0 bg-radial-gradient(circle at center, transparent 60%, rgba(36, 57, 42, 0.2) 100%); pointer-events-none;"></div>
    
    <!-- 云雾遮罩 -->
    <div id="cloud-container" class="cloud-container absolute inset-0 z-30 pointer-events-none" :class="{ 'clouds-parted': isCloudParted }" style="background: rgba(242, 239, 233, 0.92); transition: all 2s cubic-bezier(0.22, 1, 0.36, 1);">
      <div class="cloud-inner absolute inset-0" style="background-image: url('https://www.transparenttextures.com/patterns/overcast.png'); background-blend-mode: overlay; opacity: 0.6; transition: opacity 2.5s ease-out;"></div>
    </div>

    <!-- 顶部信息 -->
    <div class="fixed top-0 left-0 w-full z-50 px-5 py-6 flex justify-between items-start">
      <div class="flex flex-col gap-1">
        <div class="border-2 border-accent text-accent font-bold text-base px-1 py-0.5 inline-block shadow-[2px_2px_0_rgba(188,97,30,0.1)]">山水</div>
        <div class="text-[10px] tracking-[0.3em] text-gray-500 uppercase mt-1">SHAN SHUI TEA</div>
      </div>
      <div class="text-leafGreen flex flex-col items-end">
        <span class="text-xs tracking-tighter">丙午年 · 春季</span>
        <div class="w-10 h-[1px] bg-leafGreen mt-1 opacity-40"></div>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="h-screen flex flex-col justify-center px-4 relative px-5 z-20">
      <!-- 背景大字 -->
      <div class="absolute right-[-15%] top-1/4 text-[25vh] font-serif text-darkGreen/5 select-none pointer-events-none vertical-text">
        品茗
      </div>

      <!-- 主标题 -->
      <div class="z-20 fade-in-blur" style="animation-delay: 0.3s">
        <h1 class="flex flex-row-reverse gap-6 items-start">
          <span class="text-3xl font-serif vertical-text py-3 border-r border-accent/20">
            浮生半日<span class="text-gradient from-accent to-[#8a4814]">闲</span>
          </span>
          <span class="text-xs font-light text-gray-500 vertical-text tracking-[0.8em] pt-16">
            静听群山草木心
          </span>
        </h1>
      </div>

      <!-- 图片卡片 -->
      <div class="relative z-10 w-full mt-10 flex justify-center fade-in-blur" style="animation-delay: 0.6s">
        <div class="w-[180px] h-[220px] relative transition-all duration-800 hover:-translate-y-1 hover:shadow-lg">
          <div class="absolute -inset-2 border border-darkGreen/10"></div>
          <div class="w-full h-full overflow-hidden shadow-xl bg-white p-2">
            <img 
              src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=600&auto=format&fit=crop"
              class="w-full h-full object-cover grayscale-20 hover:grayscale-0 transition-all duration-1000"
              alt="茶道意境"
              loading="lazy"
            >
            <div class="absolute bottom-4 right-4 text-[9px] text-white bg-darkGreen/80 px-2 py-2 nav-blur">
              <span class="block border-b border-white/20 pb-1 mb-1">产地：云雾深处</span>
              <span class="block">经纬：29.12N / 110.45E</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 入席按钮 -->
      <div class="mt-12 flex justify-center fade-in-blur" style="animation-delay: 0.9s">
        <button 
          @click="switchToHome"
          class="relative py-3 px-10 border border-darkGreen overflow-hidden tea-btn-shine active:scale-95"
        >
          <span class="relative z-10 text-darkGreen hover:text-white transition-colors duration-500 tracking-[1em] text-sm">入席</span>
          <div class="absolute inset-0 bg-darkGreen -translate-x-full hover:translate-x-0 transition-transform duration-700"></div>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const isCloudParted = ref(false)

// 页面挂载后初始化云雾层
onMounted(() => {
  setTimeout(() => {
    const cloudContainer = document.querySelector('.cloud-container')
    if (cloudContainer) {
      cloudContainer.style.opacity = 1
    }
  }, 300)
  
  // 禁用双击缩放
  document.addEventListener('dblclick', (e) => e.preventDefault())
})

// 切换到首页
const switchToHome = () => {
  // 触发云雾散开动画
  isCloudParted.value = true
  
  // 动画完成后跳转到首页
  setTimeout(() => {
    router.push({ name: 'home' })
  }, 2000)
}
</script>
