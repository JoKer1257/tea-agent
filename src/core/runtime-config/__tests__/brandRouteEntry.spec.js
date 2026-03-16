import { describe, expect, it, vi } from 'vitest'

import { ensureBrandRouteState } from '../brandRouteEntry.js'

describe('ensureBrandRouteState', () => {
  it('loads the brand when the route brand differs from the store state', async () => {
    const brandStore = {
      brandId: 'brand_legacy',
      isLoaded: true,
      loadBrand: vi.fn().mockResolvedValue(true),
      setCurrentSku: vi.fn()
    }

    await expect(
      ensureBrandRouteState({
        brandId: 'brand_001',
        brandStore
      })
    ).resolves.toBe(true)

    expect(brandStore.loadBrand).toHaveBeenCalledWith('brand_001', undefined)
    expect(brandStore.setCurrentSku).not.toHaveBeenCalled()
  })

  it('reuses the loaded brand and only updates the current sku when possible', async () => {
    const brandStore = {
      brandId: 'brand_001',
      isLoaded: true,
      loadBrand: vi.fn().mockResolvedValue(true),
      setCurrentSku: vi.fn()
    }

    await expect(
      ensureBrandRouteState({
        brandId: 'brand_001',
        brandStore,
        skuId: '12'
      })
    ).resolves.toBe(true)

    expect(brandStore.loadBrand).not.toHaveBeenCalled()
    expect(brandStore.setCurrentSku).toHaveBeenCalledWith(12)
  })

  it('returns false when brandId is missing', async () => {
    const brandStore = {
      brandId: null,
      isLoaded: false,
      loadBrand: vi.fn(),
      setCurrentSku: vi.fn()
    }

    await expect(
      ensureBrandRouteState({
        brandId: '',
        brandStore
      })
    ).resolves.toBe(false)

    expect(brandStore.loadBrand).not.toHaveBeenCalled()
    expect(brandStore.setCurrentSku).not.toHaveBeenCalled()
  })

  it('blocks access when a required module is not enabled for the brand', async () => {
    const onModuleUnavailable = vi.fn()
    const brandStore = {
      brandId: 'brand_001',
      isLoaded: true,
      loadBrand: vi.fn().mockResolvedValue(true),
      runtimeModules: ['hero', 'product-grid'],
      setCurrentSku: vi.fn()
    }

    await expect(
      ensureBrandRouteState({
        brandId: 'brand_001',
        brandStore,
        onModuleUnavailable,
        requiredModuleId: 'ai'
      })
    ).resolves.toBe(false)

    expect(onModuleUnavailable).toHaveBeenCalledWith({
      brandId: 'brand_001',
      requiredModuleId: 'ai'
    })
  })
})
