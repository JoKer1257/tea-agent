<template>
  <div class="page" id="tab-gift" style="background-color: #F2EFE9; background-image: url('https://www.transparenttextures.com/patterns/rice-paper.png'); background-blend-mode: soft-light;">
    <div style="height: 100vh; display: flex; flex-direction: column;">
      <div style="padding: 24px; text-align: center; border-bottom: 1px solid rgba(36, 57, 42, 0.05);">
        <h2 style="font-family: serif; font-size: 20px; letter-spacing: 0.2em;">茶礼甄选</h2>
        <p style="font-size: 10px; color: #9CA3AF; margin-top: 8px; letter-spacing: 0.1em;">东方雅韵 · 礼赠知己</p>
      </div>

      <div style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 24px; overflow-y: auto; padding-bottom: 80px;">
        <!-- 礼盒列表 -->
        <div v-for="gift in giftList" :key="gift.id" 
             class="bg-white/80 rounded-sm p-4 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer"
             @click="selectGift(gift)">
          <div class="flex gap-4">
            <div class="w-1/3 aspect-square overflow-hidden rounded-sm">
              <img :src="gift.image" class="w-full h-full object-cover" :alt="gift.name">
            </div>
            <div class="w-2/3">
              <h3 class="font-serif text-base mb-2">{{ gift.name }}</h3>
              <p class="text-[10px] text-gray-500 mb-2">{{ gift.description }}</p>
              <div class="flex items-center justify-between">
                <div class="text-accent font-serif">¥ {{ gift.price }} <span class="text-[10px] text-gray-400 font-sans">/ {{ gift.unit }}</span></div>
                <div class="flex items-center gap-1">
                  <i class="fa fa-star text-yellow-500 text-xs"></i>
                  <span class="text-xs text-gray-400">{{ gift.rating }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 购买须知 -->
        <div class="bg-accent/10 rounded-sm p-4 mt-8">
          <h4 class="font-serif text-sm mb-2 text-center">购买须知</h4>
          <div class="text-xs text-gray-600 space-y-1">
            <p>• 所有礼盒均支持定制包装，可添加企业LOGO</p>
            <p>• 满1000元免费配送，偏远地区除外</p>
            <p>• 支持开箱验货，7天无理由退换</p>
            <p>• 购买即赠品茶手册与冲泡茶具</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const giftList = ref([
  {
    id: 1,
    name: '山水雅集礼盒',
    description: '内含大红袍、白毫银针、龙井各30g，手工锦盒包装',
    price: '1,680',
    unit: '套',
    image: 'https://images.unsplash.com/photo-1545173168-9f1947eebb7f?q=80&w=400&auto=format&fit=crop',
    rating: '4.9'
  },
  {
    id: 2,
    name: '禅意茶器礼盒',
    description: '汝窑茶具一套 + 特级铁观音50g，礼盒装',
    price: '980',
    unit: '套',
    image: 'https://images.unsplash.com/photo-1574109459040-9b9f76fcabf6?q=80&w=400&auto=format&fit=crop',
    rating: '4.8'
  },
  {
    id: 3,
    name: '四季茗茶礼盒',
    description: '春茶、夏茶、秋茶、冬茶各50g，四季时令精选',
    price: '1,280',
    unit: '套',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=400&auto=format&fit=crop',
    rating: '4.7'
  },
  {
    id: 4,
    name: '大师监制礼盒',
    description: '非遗传承人手工制作，限量版收藏级茶品',
    price: '3,280',
    unit: '套',
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?q=80&w=400&auto=format&fit=crop',
    rating: '5.0'
  },
  {
    id: 5,
    name: '商务茗茶套装',
    description: '高端商务场合专用，含茶具+茶点+茶书',
    price: '2,180',
    unit: '套',
    image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?q=80&w=400&auto=format&fit=crop',
    rating: '4.6'
  }
])

const selectGift = (gift) => {
  router.push({ name: 'gift-detail', params: { id: gift.id } })
}
</script>

<style scoped>
.page {
  background-color: #F2EFE9;
  background-image: url("https://www.transparenttextures.com/patterns/rice-paper.png");
  background-blend-mode: soft-light;
}
</style>
