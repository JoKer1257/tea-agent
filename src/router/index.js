import { createRouter, createWebHistory } from 'vue-router'
import { prototypeRoutes } from './prototypeRoutes'
import { targetRoutes } from './targetRoutes'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: prototypeRoutes,
  // 页面切换时滚动到顶部
  scrollBehavior() {
    return { top: 0 }
  }
})

export { prototypeRoutes, targetRoutes }
export default router
