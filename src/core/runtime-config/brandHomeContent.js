const DEFAULT_BRAND_HOME_MODULES = ['hero', 'product-grid']
const MODULE_ACTIONS = {
  ai: {
    description: '用 AI 快速找到适合你的茶',
    icon: 'AI',
    moduleId: 'ai',
    title: '智能荐茶',
    to: '/ai'
  },
  gift: {
    description: '查看礼品兑换与精选茶礼',
    icon: 'GIFT',
    moduleId: 'gift',
    title: '茶礼商城',
    to: '/gift'
  },
  lottery: {
    description: '参与抽签和节气礼遇',
    icon: 'LUCK',
    moduleId: 'lottery',
    title: '节气福礼',
    to: '/lottery'
  },
  trace: {
    description: '查看产地、批次与溯源信息',
    icon: 'TRACE',
    moduleId: 'trace',
    title: '茶品溯源',
    to: '/trace'
  }
}

export const normalizeBrandHomeModules = (modules = []) =>
  modules.length > 0 ? modules : DEFAULT_BRAND_HOME_MODULES

export const createBrandHomeContent = ({
  brand = {},
  runtimeModules = [],
  skus = []
}) => {
  const modules = normalizeBrandHomeModules(runtimeModules)

  return {
    couponMessage: `${brand.name || '品牌'} 新客礼遇已开启`,
    displaySkus: modules.includes('product-grid') ? skus : [],
    featuredImage: skus[0]?.coverUrl ?? brand.heroImage ?? '',
    heroSubtitle: brand.slogan || '请完善品牌标语',
    heroTitle: brand.name || '未命名品牌',
    modules,
    quickActions: modules
      .map((moduleId) => MODULE_ACTIONS[moduleId])
      .filter(Boolean),
    showCouponStrip: modules.includes('coupon-strip'),
    showHero: modules.includes('hero'),
    showQuickActions: modules.some((moduleId) => MODULE_ACTIONS[moduleId]),
    showProductGrid: modules.includes('product-grid')
  }
}
