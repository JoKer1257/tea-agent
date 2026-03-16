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
} = {}) => {
  const brandStore = new Map(brands.map((brand) => [brand.brandId, { ...brand }]))

  const listBrands = () => ({
    brands: [...brandStore.values()].map((brand) => {
      const versions = runtimeConfigRepository.listVersions({
        brandId: brand.brandId
      })

      return {
        ...brand,
        latestDraftVersion: versions.latestDraftVersion,
        latestPublishedVersion: versions.latestPublishedVersion
      }
    }),
    total: brandStore.size
  })

  return {
    listBrands,
    updateBrandStatus: ({ brandId, status }) => {
      if (!['active', 'suspended'].includes(status)) {
        throw {
          code: 'invalid_brand_status',
          message: `不支持的品牌状态: ${status}`,
          status: 422
        }
      }

      const existing = brandStore.get(brandId)

      if (!existing) {
        throw {
          code: 'brand_not_found',
          message: `未找到品牌 ${brandId}`,
          status: 404
        }
      }

      const nextBrand = {
        ...existing,
        status
      }
      brandStore.set(brandId, nextBrand)

      const versions = runtimeConfigRepository.listVersions({
        brandId
      })

      return {
        brand: {
          ...nextBrand,
          latestDraftVersion: versions.latestDraftVersion,
          latestPublishedVersion: versions.latestPublishedVersion
        },
        updated: true
      }
    }
  }
}

export const createDefaultBrandCatalogRepository = () => createMockBrandCatalogRepository()
