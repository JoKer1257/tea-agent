export const ensureBrandRouteState = async ({
  brandId,
  brandStore,
  loadBrandOptions,
  onModuleUnavailable,
  requiredModuleId,
  skuId
}) => {
  const normalizedBrandId = brandId == null ? '' : String(brandId)
  if (!normalizedBrandId) return false

  const shouldLoadBrand =
    !brandStore.isLoaded || String(brandStore.brandId ?? '') !== normalizedBrandId

  if (shouldLoadBrand) {
    const isLoaded = await brandStore.loadBrand(normalizedBrandId, loadBrandOptions)
    if (!isLoaded) return false
  }

  if (skuId != null && skuId !== '') {
    brandStore.setCurrentSku(Number(skuId))
  }

  if (requiredModuleId) {
    const runtimeModules = Array.isArray(brandStore.runtimeModules) ? brandStore.runtimeModules : []
    if (!runtimeModules.includes(requiredModuleId)) {
      onModuleUnavailable?.({
        brandId: normalizedBrandId,
        requiredModuleId
      })
      return false
    }
  }

  return true
}
