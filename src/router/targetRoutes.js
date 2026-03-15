export const targetRoutes = [
  {
    path: '/scan',
    name: 'scan',
    component: () => import('../views/scan/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/welcome',
    name: 'welcome',
    component: () => import('../views/welcome/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/story',
    name: 'story',
    component: () => import('../views/story/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/quiz',
    name: 'quiz',
    component: () => import('../views/quiz/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/result',
    name: 'result',
    component: () => import('../views/result/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/lottery',
    name: 'lottery',
    component: () => import('../views/lottery/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/coupons-center',
    name: 'coupons-center',
    component: () => import('../views/coupons/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/user',
    name: 'user-center',
    component: () => import('../views/user/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/form',
    name: 'form',
    component: () => import('../views/form/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/conversion',
    name: 'conversion',
    component: () => import('../views/conversion/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/brand/:id',
    name: 'brand-home',
    component: () => import('../views/brand/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/brand/:id/product/:skuId',
    name: 'brand-product',
    component: () => import('../views/product/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/brand/:id/ai',
    name: 'brand-ai',
    component: () => import('../views/ai/index.vue'),
    meta: {
      stage: 'target'
    }
  },
  {
    path: '/brand/:id/lottery',
    name: 'brand-lottery',
    component: () => import('../views/lottery/index.vue'),
    meta: {
      stage: 'target'
    }
  }
]
