import { describe, expect, it } from 'vitest'

import { createBrandConfigPreviewModel } from '../brandConfigPreviewModel'

describe('brand config preview model', () => {
  it('builds a page-friendly preview model from runtime config state', () => {
    expect(
      createBrandConfigPreviewModel({
        draftVersion: 7,
        runtimeConfig: {
          brand: {
            name: '山雾茶社',
            slogan: '春山新芽，慢火出香'
          },
          modules: ['hero', 'product-grid', 'coupon-strip'],
          themeVars: {
            '--brand-accent': '#2f6b3f',
            '--brand-bg': '#f7f1e8'
          }
        },
        templateId: 'classic-landing'
      })
    ).toEqual({
      brandName: '山雾茶社',
      draftVersion: 7,
      moduleCountLabel: '3 个模块',
      modules: ['hero', 'product-grid', 'coupon-strip'],
      slogan: '春山新芽，慢火出香',
      templateId: 'classic-landing',
      themeTokenCount: 2
    })
  })
})
