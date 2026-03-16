import { createAdminActivityLog } from './adminDemoSummary'
import { loadBrandCatalog } from './brandCatalogFlow'
import { loadTemplateGrants } from './templateGrantFlow'

export const loadAdminActivityLog = ({
  brandId,
  createActivityLog = createAdminActivityLog
}: {
  brandId?: string
  createActivityLog?: typeof createAdminActivityLog
} = {}) => {
  const items = createActivityLog()

  return {
    brandId,
    items: brandId ? items.filter((item) => item.brandId === brandId) : items
  }
}

export const loadLiveAdminActivityLog = async ({
  brandId,
  createActivityLog = createAdminActivityLog,
  loadBrandCatalogFn = loadBrandCatalog,
  loadTemplateGrantsFn = loadTemplateGrants
}: {
  brandId?: string
  createActivityLog?: typeof createAdminActivityLog
  loadBrandCatalogFn?: typeof loadBrandCatalog
  loadTemplateGrantsFn?: typeof loadTemplateGrants
} = {}) => {
  const brandCatalog = await loadBrandCatalogFn()
  const brands = brandCatalog.brands ?? []
  const templateGrantGroups = await Promise.all(
    brands.map(async (brand) => ({
      brandId: brand.brandId,
      grants: (await loadTemplateGrantsFn({
        brandId: brand.brandId
      })).grants
    }))
  )

  return loadAdminActivityLog({
    brandId,
    createActivityLog: () =>
      createActivityLog({
        brands,
        templateGrantGroups,
        versionStates: brands.map((brand) => ({
          brandId: brand.brandId,
          latestDraftVersion: brand.latestDraftVersion,
          latestPublishedVersion: brand.latestPublishedVersion
        }))
      })
  })
}
