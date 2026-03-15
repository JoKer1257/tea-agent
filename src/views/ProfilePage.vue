<template>
  <div class="page" id="tab-profile" style="background-color: #F2EFE9; background-image: url('https://www.transparenttextures.com/patterns/rice-paper.png'); background-blend-mode: soft-light;">
    <div style="height: 100vh; display: flex; flex-direction: column;">
      <div style="padding: 24px; text-align: center; border-bottom: 1px solid rgba(36, 57, 42, 0.05);">
        <h2 style="font-family: serif; font-size: 20px; letter-spacing: 0.2em;">茶友自省</h2>
        <p style="font-size: 10px; color: #9CA3AF; margin-top: 8px; letter-spacing: 0.1em;">知己知茶 · 知味知心</p>
      </div>

      <div style="flex: 1; padding: 16px; display: flex; flex-direction: column; gap: 24px; overflow-y: auto; padding-bottom: 80px;">
        <!-- 个人信息 -->
        <div class="flex flex-col items-center py-8">
          <div class="w-20 h-20 rounded-full overflow-hidden border-2 border-accent/30 mb-4">
            <img src="https://images.unsplash.com/photo-1508214751196-bcfd4ca60f91?q=80&w=200&auto=format&fit=crop"
              class="w-full h-full object-cover" alt="头像">
          </div>
          <div class="font-serif text-base mb-1">{{ userInfo.name }}</div>
          <div class="text-[10px] text-gray-400">已品鉴 {{ userInfo.tastedCount }} 款茶品</div>
          <div class="flex gap-4 mt-4">
            <div class="text-center">
              <div class="text-lg font-serif text-accent">{{ userInfo.collectionCount }}</div>
              <div class="text-[10px] text-gray-400">收藏</div>
            </div>
            <div class="text-center">
              <div class="text-lg font-serif text-accent">{{ userInfo.shareCount }}</div>
              <div class="text-[10px] text-gray-400">分享</div>
            </div>
            <div class="text-center">
              <div class="text-lg font-serif text-accent">{{ userInfo.points }}</div>
              <div class="text-[10px] text-gray-400">积分</div>
            </div>
          </div>
        </div>

        <!-- 功能列表 -->
        <div class="space-y-3">
          <div v-for="item in menuItems" :key="item.id"
               class="flex justify-between items-center p-4 bg-white/80 rounded-sm transition-all hover:bg-white cursor-pointer"
               @click="handleMenuClick(item)">
            <div class="flex items-center gap-3">
              <i :class="item.icon" class="text-leafGreen"></i>
              <span class="text-xs font-serif">{{ item.title }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span v-if="item.badge" class="bg-accent text-white text-[10px] px-2 py-1 rounded-full">{{ item.badge }}</span>
              <i class="fa fa-chevron-right text-gray-300 text-xs"></i>
            </div>
          </div>
        </div>

        <!-- 品茶统计 -->
        <div class="bg-white/80 rounded-sm p-4 mt-6">
          <h3 class="font-serif text-sm mb-3">品茶统计</h3>
          <div class="space-y-2">
            <div v-for="stat in teaStats" :key="stat.type" class="flex justify-between items-center">
              <span class="text-xs text-gray-600">{{ stat.type }}</span>
              <div class="flex items-center gap-2">
                <div class="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div class="h-full bg-accent rounded-full transition-all" :style="{ width: stat.percentage + '%' }"></div>
                </div>
                <span class="text-xs text-gray-400">{{ stat.count }}次</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 退出登录 -->
        <div class="pt-4">
          <button @click="logout"
                  class="w-full py-3 border border-darkGreen/30 text-darkGreen text-sm font-serif transition-all hover:bg-darkGreen hover:text-white">
            退出登录
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const userInfo = ref({
  name: '茶客',
  tastedCount: 12,
  collectionCount: 8,
  shareCount: 5,
  points: 168
})

const menuItems = ref([
  {
    id: 1,
    title: '我的品鉴',
    icon: 'fa fa-book',
    badge: '3',
    route: { name: 'profile-tasting' }
  },
  {
    id: 2,
    title: '我的收藏',
    icon: 'fa fa-heart',
    badge: null,
    route: { name: 'profile-collection' }
  },
  {
    id: 3,
    title: '优惠券',
    icon: 'fa fa-ticket',
    badge: '2',
    route: { name: 'profile-coupons' }
  },
  {
    id: 4,
    title: '订单记录',
    icon: 'fa fa-list-alt',
    badge: null,
    route: { name: 'profile-orders' }
  },
  {
    id: 5,
    title: '地址管理',
    icon: 'fa fa-map-marker',
    badge: null,
    route: { name: 'profile-addresses' }
  },
  {
    id: 6,
    title: '设置',
    icon: 'fa fa-cog',
    badge: null,
    route: { name: 'profile-settings' }
  }
])

const teaStats = ref([
  { type: '绿茶', count: 5, percentage: 42 },
  { type: '红茶', count: 3, percentage: 25 },
  { type: '乌龙茶', count: 3, percentage: 25 },
  { type: '白茶', count: 1, percentage: 8 }
])

const handleMenuClick = (item) => {
  if (item.route) {
    router.push(item.route)
  }
}

const logout = () => {
  // 清除用户信息
  localStorage.removeItem('userInfo')
  // 跳转到登录页
  router.push({ name: 'login' })
}
</script>

<style scoped>
.page {
  background-color: #F2EFE9;
  background-image: url("https://www.transparenttextures.com/patterns/rice-paper.png");
  background-blend-mode: soft-light;
}
</style>
