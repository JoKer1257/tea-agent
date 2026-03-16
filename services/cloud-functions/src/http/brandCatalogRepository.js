import { createDefaultRuntimeConfigRepository } from './runtimeConfigRepository.js'

const DEFAULT_BRANDS = [
  {
    brandId: 'brand_001',
    brandName: '山雾茶社',
    status: 'active',
    templateId: 'classic-landing'
  },
  {
    brandId: 'brand_002',
    brandName: '潮汐茶铺',
    status: 'active',
    templateId: 'coastal-story'
  }
]

export const createMockBrandCatalogRepository = ({
  brands = DEFAULT_BRANDS,
  runtimeConfigRepository = createDefaultRuntimeConfigRepository()
} = {}) => ({
  listBrands: () => ({
    brands: brands.map((brand) => {
      const versions = runtimeConfigRepository.listVersions({
        brandId: brand.brandId
      })

      return {
        ...brand,
        latestDraftVersion: versions.latestDraftVersion,
        latestPublishedVersion: versions.latestPublishedVersion
      }
    }),
    total: brands.length
  })
})

export const createDefaultBrandCatalogRepository = () => createMockBrandCatalogRepository()
