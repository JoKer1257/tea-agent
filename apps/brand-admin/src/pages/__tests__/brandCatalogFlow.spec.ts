import { describe, expect, it, vi } from 'vitest'

import {
  createBrandCatalogRequestHandlers,
  createBrandCatalogCloudBaseEnv,
  loadBrandCatalog,
  updateBrandCatalogStatus
} from '../brandCatalogFlow'

describe('brand catalog flow', () => {
  it('normalizes Vite-style env vars for live brand catalog access', () => {
    expect(
      createBrandCatalogCloudBaseEnv({
        VITE_CLOUDBASE_BRAND_COLLECTION: 'brands_live',
        VITE_CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
        VITE_CLOUDBASE_REGION: 'ap-shanghai',
        VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
      })
    ).toEqual({
      CLOUDBASE_BRAND_COLLECTION: 'brands_live',
      CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
      CLOUDBASE_REGION: 'ap-shanghai',
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
    })
  })

  it('prefers the live brand catalog request handler when provided', async () => {
    const requestBrandCatalog = vi.fn(async () => ({
      brands: [
        {
          brandId: 'brand_001',
          brandName: '山雾茶社',
          latestDraftVersion: 7,
          latestPublishedVersion: 5,
          status: 'active',
          templateId: 'classic-landing'
        }
      ],
      total: 1
    }))
    const localHandleHttpRequest = vi.fn()

    const handlers = createBrandCatalogRequestHandlers({
      env: {
        CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
        CLOUDBASE_REGION: 'ap-shanghai',
        CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
      },
      localHandleHttpRequest,
      requestBrandCatalog
    })

    await expect(handlers.requestBrandCatalog()).resolves.toEqual({
      brands: [
        {
          brandId: 'brand_001',
          brandName: '山雾茶社',
          latestDraftVersion: 7,
          latestPublishedVersion: 5,
          status: 'active',
          templateId: 'classic-landing'
        }
      ],
      total: 1
    })

    expect(localHandleHttpRequest).not.toHaveBeenCalled()
  })

  it('loads the brand catalog through the shared request contract', async () => {
    await expect(
      loadBrandCatalog({
        requestBrandCatalog: async () => ({
          brands: [
            {
              brandId: 'brand_001',
              brandName: '山雾茶社',
              latestDraftVersion: 7,
              latestPublishedVersion: 5,
              status: 'active',
              templateId: 'classic-landing'
            },
            {
              brandId: 'brand_002',
              brandName: '潮汐茶铺',
              latestDraftVersion: 3,
              latestPublishedVersion: 2,
              status: 'active',
              templateId: 'coastal-story'
            }
          ],
          total: 2
        })
      })
    ).resolves.toEqual({
      brands: [
        {
          brandId: 'brand_001',
          brandName: '山雾茶社',
          latestDraftVersion: 7,
          latestPublishedVersion: 5,
          status: 'active',
          templateId: 'classic-landing'
        },
        {
          brandId: 'brand_002',
          brandName: '潮汐茶铺',
          latestDraftVersion: 3,
          latestPublishedVersion: 2,
          status: 'active',
          templateId: 'coastal-story'
        }
      ],
      total: 2
    })
  })

  it('updates a brand status through the shared request contract', async () => {
    await expect(
      updateBrandCatalogStatus({
        brandId: 'brand_001',
        requestBrandStatusUpdate: async () => ({
          brand: {
            brandId: 'brand_001',
            brandName: '山雾茶社',
            latestDraftVersion: 7,
            latestPublishedVersion: 5,
            status: 'suspended',
            templateId: 'classic-landing'
          },
          updated: true
        }),
        status: 'suspended'
      })
    ).resolves.toEqual({
      brand: {
        brandId: 'brand_001',
        brandName: '山雾茶社',
        latestDraftVersion: 7,
        latestPublishedVersion: 5,
        status: 'suspended',
        templateId: 'classic-landing'
      },
      updated: true
    })
  })
})
