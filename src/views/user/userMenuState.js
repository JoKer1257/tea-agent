import { createBrandModuleAvailability } from '../../core/runtime-config/brandModuleAvailability'

export const createUserMenuItems = ({ menuItems = [], runtimeModules = [] } = {}) => {
  const hasRuntimeContext = Array.isArray(runtimeModules) && runtimeModules.length > 0
  const moduleAvailability = createBrandModuleAvailability(runtimeModules)

  if (!hasRuntimeContext) {
    return menuItems
  }

  return menuItems.filter((item) => {
    if (item.requiresModule === 'gift') {
      return moduleAvailability.showCouponCenter
    }

    return true
  })
}
