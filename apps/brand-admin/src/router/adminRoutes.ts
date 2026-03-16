import AdminShell from '../layouts/AdminShell.vue'
import BrandAdminDemoHomePage from '../pages/BrandAdminDemoHomePage.vue'
import BrandCatalogDemoPage from '../pages/BrandCatalogDemoPage.vue'
import BrandConfigEditorDemoPage from '../pages/BrandConfigEditorDemoPage.vue'
import BrandDashboardDemoPage from '../pages/BrandDashboardDemoPage.vue'
import BrandConfigPreviewPage from '../pages/BrandConfigPreviewPage.vue'
import BrandConfigPreviewDemoPage from '../pages/BrandConfigPreviewDemoPage.vue'
import BrandTemplateGrantsDemoPage from '../pages/BrandTemplateGrantsDemoPage.vue'

export const adminRoutes = [
  { path: '/admin', name: 'admin-home', component: BrandAdminDemoHomePage },
  { path: '/admin/brands', name: 'admin-brand-catalog', component: BrandCatalogDemoPage },
  { path: '/admin/brand/dashboard', name: 'admin-brand-dashboard', component: BrandDashboardDemoPage },
  { path: '/admin/brand/config', name: 'admin-brand-config', component: BrandConfigEditorDemoPage },
  {
    path: '/admin/brand/templates',
    name: 'admin-brand-templates',
    component: BrandTemplateGrantsDemoPage
  },
  { path: '/admin/brand/preview', name: 'admin-brand-preview', component: BrandConfigPreviewPage },
  {
    path: '/admin/brand/preview-demo',
    name: 'admin-brand-preview-demo',
    component: BrandConfigPreviewDemoPage
  },
  { path: '/admin/brands/:brandId', name: 'admin-brand-home', component: AdminShell }
]

export const createBrandAdminCatalogPath = () => '/admin/brands'
export const createBrandAdminHomePath = (brandId: string) => `/admin/brands/${brandId}`

export const canEnterBrandAdminRoute = ({
  actorType,
  routeBrandId,
  tokenBrandId
}: {
  actorType: string
  routeBrandId?: string
  tokenBrandId?: string
}) => {
  if (actorType !== 'brand_member') {
    return {
      allowed: false,
      redirectTo: '/home'
    }
  }

  if (routeBrandId && tokenBrandId && routeBrandId !== tokenBrandId) {
    return {
      allowed: false,
      redirectTo: '/admin'
    }
  }

  return { allowed: true }
}
