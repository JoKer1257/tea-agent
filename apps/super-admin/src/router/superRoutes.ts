import SuperBrandCatalogPage from '../pages/SuperBrandCatalogPage.vue'
import SuperBrandDrilldownPage from '../pages/SuperBrandDrilldownPage.vue'
import SuperPlatformBrandsComparisonPage from '../pages/SuperPlatformBrandsComparisonPage.vue'
import SuperPlatformDashboardPage from '../pages/SuperPlatformDashboardPage.vue'

export const superRoutes = [
  { path: '/super', name: 'super-home', component: SuperPlatformDashboardPage },
  { path: '/super/platform', name: 'super-platform', component: SuperPlatformDashboardPage },
  { path: '/super/platform/brands', name: 'super-platform-brands', component: SuperPlatformBrandsComparisonPage },
  { path: '/super/brands', name: 'super-brands', component: SuperBrandCatalogPage },
  { path: '/super/brands/:brandId', name: 'super-brand-drilldown', component: SuperBrandDrilldownPage }
]

export const createSuperBrandDrilldownPath = (brandId: string) => `/super/brands/${brandId}`

export const canEnterSuperAdminRoute = ({ actorType }: { actorType: string }) => {
  if (actorType !== 'super_admin') {
    return {
      allowed: false,
      redirectTo: '/admin'
    }
  }

  return { allowed: true }
}
