import { describe, expect, it } from 'vitest'

import {
  adaptRuntimeConfigToBrandState,
  createPreviewRuntimeConfigRequest,
  extractRuntimeModules
} from '../brandRuntimeConfigAdapter.js'

describe('brand runtime config adapter', () => {
  it('creates the preview request contract for admin-side config checks', () => {
    expect(
      createPreviewRuntimeConfigRequest({
        brandId: 'brand_001',
        draftVersion: 7
      })
    ).toEqual({
      path: '/admin/preview/runtime-config',
      query: {
        brandId: 'brand_001',
        draftVersion: '7'
      }
    })
  })

  it('extracts active module ids from runtime config', () => {
    expect(
      extractRuntimeModules({
        modules: [
          { enabled: true, id: 'hero' },
          { enabled: false, id: 'coupon-strip' },
          { enabled: true, id: 'product-grid' }
        ]
      })
    ).toEqual(['hero', 'product-grid'])
  })

  it('adapts runtime config into brand store state fragments', () => {
    expect(
      adaptRuntimeConfigToBrandState({
        brand: {
          aiName: '茶小雅',
          aiWelcome: '您好',
          heroImage: 'hero.png',
          name: '雅鉴',
          slogan: '一叶知秋'
        },
        modules: [
          { enabled: true, id: 'hero' },
          { enabled: true, id: 'product-grid' }
        ],
        theme: {
          accentColor: '#BC611E',
          bgColor: '#F6F2EA',
          primaryColor: '#24392A'
        }
      })
    ).toEqual({
      brand: {
        aiName: '茶小雅',
        aiWelcome: '您好',
        heroImage: 'hero.png',
        name: '雅鉴',
        slogan: '一叶知秋'
      },
      modules: ['hero', 'product-grid'],
      themeVars: {
        '--theme-accent': '#BC611E',
        '--theme-bg': '#F6F2EA',
        '--theme-primary': '#24392A',
        '--theme-text-main': '#0C0A09',
        '--theme-text-sub': '#78716C'
      }
    })
  })
})
