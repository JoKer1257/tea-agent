import { describe, expect, it } from 'vitest'

import {
  createPreviewRuntimeConfigProvider,
  createPreviewRuntimeConfigSeed
} from '../runtimeConfigProvider.js'

describe('runtime config provider', () => {
  it('creates a stable preview seed from brand and draft identifiers', () => {
    expect(
      createPreviewRuntimeConfigSeed({
        brandId: 'brand_001',
        draftVersion: 7
      })
    ).toEqual({
      brandId: 'brand_001',
      brandName: 'brand_001 示例品牌',
      draftVersion: 7,
      slogan: '品牌预览骨架已连接',
      templateId: 'preview-brand_001'
    })
  })

  it('builds a provider around a seed loader', async () => {
    const calls = []
    const provider = createPreviewRuntimeConfigProvider({
      loadPreviewSeed: async (input) => {
        calls.push(input)

        return {
          brandId: input.brandId,
          brandName: '潮汐茶铺',
          draftVersion: input.draftVersion,
          slogan: '海风入盏，焙火回甘',
          templateId: 'coastal-story'
        }
      }
    })

    const result = await provider({
      brandId: 'brand_002',
      draftVersion: 3
    })

    expect(calls).toEqual([
      {
        brandId: 'brand_002',
        draftVersion: 3
      }
    ])

    expect(result).toEqual({
      draftVersion: 3,
      runtimeConfig: {
        brand: {
          name: '潮汐茶铺',
          slogan: '海风入盏，焙火回甘'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      templateId: 'coastal-story'
    })
  })
})
