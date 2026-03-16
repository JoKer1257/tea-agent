import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { useBrandStore } from '../brand.js'

describe('brand store runtime config integration', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('prefers the published runtime-config client when loading a brand', async () => {
    const store = useBrandStore()

    await expect(
      store.loadBrand('brand_001', {
        runtimeConfigClient: async () => ({
        brand: {
          aiName: '山雾茶灵',
          aiWelcome: '欢迎来到山雾茶社',
          name: '山雾茶社',
          slogan: '联调发布态品牌配置'
        },
          brandId: 'brand_001',
          modules: ['hero', 'product-grid'],
          request: {
            brandId: 'brand_001',
            path: '/runtime/brands/brand_001/config',
            requestId: 'req_runtime_brand_001_v5',
            source: 'runtime-config.get',
            version: '5'
          },
          sourceMode: 'published',
          templateId: 'classic-landing',
          theme: {
            accentColor: '#BC611E',
            bgColor: '#F6F2EA',
            primaryColor: '#24392A'
          },
          version: 5
        })
      })
    ).resolves.toBe(true)

    expect(store.isLoaded).toBe(true)
    expect(store.brandId).toBe('brand_001')
    expect(store.brand.name).toBe('山雾茶社')
    expect(store.brand.slogan).toBe('联调发布态品牌配置')
    expect(store.brand.aiName).toBe('山雾茶灵')
    expect(store.brand.aiWelcome).toBe('欢迎来到山雾茶社')
    expect(store.brand.theme).toEqual({
      primaryColor: '#24392A',
      accentColor: '#BC611E',
      bgColor: '#F6F2EA',
      templateId: 'classic-landing'
    })
    expect(store.runtimeModules).toEqual(['hero', 'product-grid'])
  })

  it('falls back to the legacy REST endpoints when runtime-config loading fails', async () => {
    const store = useBrandStore()
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          id: 7,
          name: '旧接口品牌',
          slug: 'legacy-brand',
          slogan: '旧接口兜底链路',
          theme_config: {
            primary_color: '#1A2B3C',
            accent_color: '#BC611E',
            bg_color: '#F8F3EB',
            template_id: 2
          }
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          items: [
            {
              id: 11,
              name: '旧接口茶品',
              category: 'oolong'
            }
          ]
        })
      })

    await expect(
      store.loadBrand('brand_legacy', {
        fetchImpl,
        runtimeConfigClient: async () => {
          throw new Error('runtime down')
        }
      })
    ).resolves.toBe(true)

    expect(fetchImpl).toHaveBeenCalledTimes(2)
    expect(store.brand.name).toBe('旧接口品牌')
    expect(store.skus).toHaveLength(1)
    expect(store.skus[0].name).toBe('旧接口茶品')
  })

  it('exposes compatibility getters for legacy target pages', async () => {
    const store = useBrandStore()

    await store.loadBrand('brand_compat', {
      runtimeConfigClient: async () => ({
        brand: {
          aiName: '兼容茶灵',
          aiWelcome: '让旧页面继续可用，也让欢迎语继续可用',
          name: '兼容品牌',
          slogan: '让旧页面继续可用'
        },
        brandId: 'brand_compat',
        modules: ['hero', 'product-grid'],
        sourceMode: 'published',
        templateId: 'classic-landing',
        theme: {
          accentColor: '#A15C2F',
          bgColor: '#F5F1E8',
          primaryColor: '#20342A'
        },
        version: 9
      })
    })

    expect(store.brandCode).toBe('brand_compat')
    expect(store.config).toMatchObject({
      name: '兼容品牌',
      slogan: '让旧页面继续可用',
      aiName: '兼容茶灵',
      aiWelcome: '让旧页面继续可用，也让欢迎语继续可用',
      modules: ['hero', 'product-grid'],
      themeConfig: {
        primaryColor: '#20342A',
        accentColor: '#A15C2F',
        bgColor: '#F5F1E8',
        templateId: 'classic-landing'
      }
    })
    expect(store.config.productImages).toEqual([])
  })
})
