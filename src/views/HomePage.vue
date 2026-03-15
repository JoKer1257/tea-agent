<template>
  <div class="page" id="tab-home" style="min-height: 100vh; background-color: #F2EFE9; background-image: url('https://www.transparenttextures.com/patterns/rice-paper.png'); background-blend-mode: soft-light;">
    <!-- 导航栏 -->
    <div style="position: sticky; top: 0; backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); z-index: 40; padding: 16px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid rgba(36, 57, 42, 0.05); background-color: rgba(242, 239, 233, 0.9);">
      <div style="display: flex; align-items: baseline; gap: 8px;">
        <span style="font-family: serif; font-weight: bold; font-size: 16px;">时令</span>
        <span style="font-size: 10px; color: #9CA3AF; letter-spacing: 0.2em; text-transform: uppercase;">Seasonal</span>
      </div>
      <div style="display: flex; gap: 16px; color: #6B7280;">
        <i class="fa fa-search transition-all hover:text-accent cursor-pointer" style="transition: all 0.2s ease; cursor: pointer;" onmouseover="this.style.color='#BC611E'" onmouseout="this.style.color='#6B7280'"></i>
        <i class="fa fa-bookmark-o transition-all hover:text-accent cursor-pointer" style="transition: all 0.2s ease; cursor: pointer;" onmouseover="this.style.color='#BC611E'" onmouseout="this.style.color='#6B7280'"></i>
      </div>
    </div>

    <!-- 横幅 -->
    <div style="padding: 16px;">
      <div style="position: relative; overflow: hidden; border-radius: 4px; height: 160px; transition: all 0.8s ease; cursor: pointer;" onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 10px 25px rgba(0,0,0,0.1)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='none'">
        <img src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop"
          style="width: 100%; height: 100%; object-fit: cover; transition: transform 2s ease;" onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'" alt="茶山">
        <div style="position: absolute; inset: 0; background-color: rgba(0, 0, 0, 0.2); transition: all 0.2s ease;" onmouseover="this.style.backgroundColor='rgba(0, 0, 0, 0.1)'" onmouseout="this.style.backgroundColor='rgba(0, 0, 0, 0.2)'"></div>
        <div style="position: absolute; inset: 0; padding: 24px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: white;">
          <div style="width: 1px; height: 32px; background-color: white; margin-bottom: 12px;"></div>
          <h2 style="font-size: 20px; font-family: serif; letter-spacing: 0.4em;">明前·龙井</h2>
          <p style="font-size: 10px; letter-spacing: 0.2em; margin-top: 4px; opacity: 0.8;">跨越千里的春之礼赞</p>
        </div>
      </div>
    </div>

    <!-- 茶品列表 -->
    <div style="padding: 16px; padding-bottom: 80px;">
      <div v-for="(tea, index) in teaList" :key="tea.id" 
           style="display: flex; gap: 16px; align-items: center; margin-bottom: 32px;"
           :style="{ flexDirection: index % 2 === 1 ? 'row-reverse' : 'row' }">
        <div style="width: 50%; aspect-ratio: 4/5; overflow: hidden; background-color: white; padding: 8px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); position: relative; transition: all 0.8s ease; cursor: pointer;"
             @click="viewTeaDetail(tea)"
             onmouseover="this.style.transform='translateY(-4px)'; this.style.boxShadow='0 10px 25px rgba(0,0,0,0.1)'"
             onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 1px 3px rgba(0,0,0,0.1)'">
          <img :src="tea.image" style="width: 100%; height: 100%; object-fit: cover;">
          <div style="position: absolute; top: 0;" :style="{ left: index % 2 === 0 ? '0' : 'auto', right: index % 2 === 1 ? '0' : 'auto' }">
            <div style="padding: 8px; font-size: 10px; color: #BC611E; font-family: serif; font-style: italic;">{{ tea.number }}</div>
          </div>
        </div>
        <div style="width: 50%;" :style="{ textAlign: index % 2 === 1 ? 'right' : 'left' }">
          <h3 style="font-family: serif; font-size: 18px; margin-bottom: 4px;">{{ tea.name }}</h3>
          <p style="font-size: 10px; color: #9CA3AF; line-height: 1.6; margin-bottom: 12px;">{{ tea.description }}</p>
          <div style="color: #BC611E; font-family: serif; font-size: 16px;">¥ {{ tea.price }} <span style="font-size: 10px; color: #9CA3AF; font-family: sans-serif;">/ {{ tea.unit }}</span></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const teaList = ref([
  {
    id: 1,
    name: '武夷大红袍',
    description: '岩骨花香，百年母树工艺传承，汤色琥珀澄亮。',
    price: '1,280',
    unit: '礼盒装',
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?q=80&w=400&auto=format&fit=crop',
    number: '壹'
  },
  {
    id: 2,
    name: '极品白毫银针',
    description: '满披白毫，如针似雪，滋味清鲜毫香显。',
    price: '860',
    unit: '50g',
    image: 'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?q=80&w=400&auto=format&fit=crop',
    number: '贰'
  },
  {
    id: 3,
    name: '西湖龙井',
    description: '色绿香郁，味甘形美，明前采摘尤为珍贵。',
    price: '680',
    unit: '250g',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=400&auto=format&fit=crop',
    number: '叁'
  },
  {
    id: 4,
    name: '安溪铁观音',
    description: '兰花香显，观音韵足，七泡有余香。',
    price: '520',
    unit: '250g',
    image: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?q=80&w=400&auto=format&fit=crop',
    number: '肆'
  }
])

const viewTeaDetail = (tea) => {
  router.push({ name: 'tea-detail', params: { id: tea.id } })
}
</script>
