import { describe, expect, it } from 'vitest'

import {
  createBrandConfigPreviewPageProps,
  loadBrandConfigPreviewPageProps
} from '../previewRuntimeFlow'

describe('preview runtime flow', () => {
  it('turns preview service output into page-ready preview props', () => {
    expect(
      createBrandConfigPreviewPageProps({
        brandId: 'brand_001',
        brandName: '山雾茶社',
        draftVersion: 7,
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing'
      })
    ).toEqual({
      preview: {
        brandName: '山雾茶社',
        draftVersion: 7,
        moduleCountLabel: '3 个模块',
        modules: ['hero', 'product-grid', 'coupon-strip'],
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing',
        themeTokenCount: 2
      }
    })
  })

  it('loads preview props through an async mock api loader', async () => {
    const result = await loadBrandConfigPreviewPageProps({
      fixtureId: 'tidal-tea'
    })

    expect(result).toEqual({
      preview: {
        brandName: '潮汐茶铺',
        draftVersion: 3,
        moduleCountLabel: '3 个模块',
        modules: ['hero', 'product-grid', 'coupon-strip'],
        slogan: '海风入盏，焙火回甘',
        templateId: 'coastal-story',
        themeTokenCount: 2
      },
      request: {
        path: '/admin/preview/runtime-config',
        query: {
          brandId: 'brand_002',
          draftVersion: '3'
        }
      }
    })
  })

  it('rejects with a stable mock api error in failure mode', async () => {
    await expect(
      loadBrandConfigPreviewPageProps({
        fixtureId: 'mountain-mist',
        responseMode: 'failure'
      })
    ).rejects.toMatchObject({
      code: 'preview_fetch_failed',
      message: '模拟接口异常'
    })
  })
})
