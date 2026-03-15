import SuperAdminShell from '../layouts/SuperAdminShell.vue'

export const superRoutes = [
  { path: '/super', name: 'super-home', component: SuperAdminShell },
  { path: '/super/brands', name: 'super-brands', component: SuperAdminShell },
  { path: '/super/brands/:brandId', name: 'super-brand-drilldown', component: SuperAdminShell }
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
