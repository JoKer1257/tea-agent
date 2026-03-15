import { createRouter, createWebHistory } from 'vue-router'
import LandingPage from '../views/LandingPage.vue'
import HomePage from '../views/HomePage.vue'
import AiTeaPage from '../views/AiTeaPage.vue'
import GiftPage from '../views/GiftPage.vue'
import ProfilePage from '../views/ProfilePage.vue'
import PlaceholderPage from '../views/system/PlaceholderPage.vue'

const routes = [
  {
    path: '/',
    name: 'landing',
    component: LandingPage
  },
  {
    path: '/home',
    name: 'home',
    component: HomePage
  },
  {
    path: '/ai',
    name: 'ai',
    component: AiTeaPage
  },
  {
    path: '/gift',
    name: 'gift',
    component: GiftPage
  },
  {
    path: '/profile',
    name: 'profile',
    component: ProfilePage
  },
  {
    path: '/tea/:id',
    name: 'tea-detail',
    component: PlaceholderPage,
    meta: {
      title: '茶品详情',
      description: '当前原型先使用统一占位页承接茶品详情，后续会替换为完整商品与品牌详情页。',
      primaryAction: { label: '回到时令页', to: '/home' }
    }
  },
  {
    path: '/gift/:id',
    name: 'gift-detail',
    component: PlaceholderPage,
    meta: {
      title: '礼盒详情',
      description: '当前原型先闭合礼品详情跳转，后续阶段会在这里接入真实的礼盒详情、购买与履约流程。',
      primaryAction: { label: '回到茶礼页', to: '/gift' }
    }
  },
  {
    path: '/tasting',
    name: 'profile-tasting',
    component: PlaceholderPage,
    meta: {
      title: '我的品鉴',
      description: '这里将承接用户的品鉴记录、评分和历史体验内容。',
      primaryAction: { label: '回到个人中心', to: '/profile' }
    }
  },
  {
    path: '/collection',
    name: 'profile-collection',
    component: PlaceholderPage,
    meta: {
      title: '我的收藏',
      description: '这里将承接用户收藏的茶品、内容与品牌资产。',
      primaryAction: { label: '回到个人中心', to: '/profile' }
    }
  },
  {
    path: '/coupons',
    name: 'profile-coupons',
    component: PlaceholderPage,
    meta: {
      title: '优惠券',
      description: '这里将展示用户可用票券、领取记录和核销状态。',
      primaryAction: { label: '回到个人中心', to: '/profile' }
    }
  },
  {
    path: '/orders',
    name: 'profile-orders',
    component: PlaceholderPage,
    meta: {
      title: '订单记录',
      description: '这里将承接礼品商城和后续交易链路的订单查询能力。',
      primaryAction: { label: '回到个人中心', to: '/profile' }
    }
  },
  {
    path: '/addresses',
    name: 'profile-addresses',
    component: PlaceholderPage,
    meta: {
      title: '地址管理',
      description: '这里将承接用户收货地址、联系人与投递偏好设置。',
      primaryAction: { label: '回到个人中心', to: '/profile' }
    }
  },
  {
    path: '/settings',
    name: 'profile-settings',
    component: PlaceholderPage,
    meta: {
      title: '设置',
      description: '这里将承接账号设置、通知偏好与隐私配置。',
      primaryAction: { label: '回到个人中心', to: '/profile' }
    }
  },
  {
    path: '/login',
    name: 'login',
    component: PlaceholderPage,
    meta: {
      title: '登录',
      description: '当前原型先用占位页承接登录入口，后续会接入统一认证与用户身份体系。',
      primaryAction: { label: '回到首页', to: '/' }
    }
  }
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  // 页面切换时滚动到顶部
  scrollBehavior() {
    return { top: 0 }
  }
})

export default router
