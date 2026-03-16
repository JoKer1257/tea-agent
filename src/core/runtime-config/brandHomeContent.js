const DEFAULT_BRAND_HOME_MODULES = ['hero', 'product-grid']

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
    showCouponStrip: modules.includes('coupon-strip'),
    showHero: modules.includes('hero'),
    showProductGrid: modules.includes('product-grid')
  }
}
