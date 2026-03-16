import { describe, expect, it } from 'vitest'

import {
  createPublishedRuntimeConfigClient,
  createRuntimeConfigRequest,
  createThemeVars,
  normalizeRuntimeConfigEnvelope
} from '../runtimeConfigLoader.js'

describe('runtime config loader', () => {
  it('builds a stable request contract for brand runtime config', () => {
    expect(
      createRuntimeConfigRequest({
        brandId: 'brand_001',
        preview: true,
        version: 3
      })
    ).toEqual({
      path: '/runtime/brands/brand_001/config',
      query: {
        preview: 'true',
        version: '3'
      }
    })
  })

  it('normalizes runtime config into a predictable envelope', () => {
    expect(
      normalizeRuntimeConfigEnvelope({
        brandId: 'brand_001',
        modules: ['hero', 'product-grid'],
        templateId: 'classic-landing',
        theme: {
          accentColor: '#BC611E',
          bgColor: '#F6F2EA',
          primaryColor: '#24392A'
        },
        version: 5
      })
    ).toEqual({
      brandId: 'brand_001',
      modules: ['hero', 'product-grid'],
      templateId: 'classic-landing',
      theme: {
        accentColor: '#BC611E',
        bgColor: '#F6F2EA',
        primaryColor: '#24392A'
      },
      version: 5
    })
  })

  it('creates theme vars with shared fallbacks', () => {
    expect(
      createThemeVars({
        accentColor: '#BC611E',
        bgColor: '#F6F2EA',
        primaryColor: '#24392A'
      })
    ).toEqual({
      '--theme-accent': '#BC611E',
      '--theme-bg': '#F6F2EA',
      '--theme-primary': '#24392A',
      '--theme-text-main': '#0C0A09',
      '--theme-text-sub': '#78716C'
    })
  })

  it('loads the latest published runtime config through shared contracts', async () => {
    const client = createPublishedRuntimeConfigClient({
      requestRuntimeConfig: async () => ({
        data: {
          draftVersion: 5,
          runtimeConfig: {
            brand: {
              name: '山雾茶社',
              slogan: '松风入盏，茶气入山'
            },
            modules: ['hero', 'product-grid'],
            themeVars: {
              '--brand-accent': '#BC611E',
              '--brand-bg': '#F6F2EA',
              '--brand-primary': '#24392A'
            }
          },
          sourceMode: 'published',
          templateId: 'classic-landing'
        },
        requestId: 'req_runtime_brand_001_v5',
        routeId: 'runtime-config.get',
        success: true
      }),
      requestRuntimeConfigVersions: async () => ({
        data: {
          brandId: 'brand_001',
          draftVersions: [7, 6],
          latestDraftVersion: 7,
          latestPublishedVersion: 5,
          publishedVersions: [5]
        },
        requestId: 'req_versions_brand_001',
        routeId: 'runtime-config.versions',
        success: true
      })
    })

    await expect(
      client({
        brandId: 'brand_001'
      })
    ).resolves.toEqual({
      brand: {
        aiName: '茶小雅',
        aiWelcome: '你好，我是您的专属品茶顾问',
        name: '山雾茶社',
        slogan: '松风入盏，茶气入山'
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
})
