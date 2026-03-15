import { describe, expect, it } from 'vitest'

import { createBrandConfigPreviewPageProps } from '../previewRuntimeFlow'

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
})
