import { describe, expect, it } from 'vitest'

import {
  createBrandHomeContent,
  normalizeBrandHomeModules
} from '../brandHomeContent.js'

describe('brand home content', () => {
  it('falls back to the default runtime modules when no modules are configured', () => {
    expect(normalizeBrandHomeModules()).toEqual(['hero', 'product-grid'])
  })

  it('derives hero, coupon strip, and product visibility from runtime modules', () => {
    expect(
      createBrandHomeContent({
        brand: {
          name: '山雾茶社',
          slogan: '春山新芽，慢火出香'
        },
        runtimeModules: ['hero', 'coupon-strip'],
        skus: [
          {
            coverUrl: 'https://example.com/sku.jpg',
            id: 1,
            name: '武夷大红袍'
          }
        ]
      })
    ).toEqual({
      couponMessage: '山雾茶社 新客礼遇已开启',
      displaySkus: [],
      featuredImage: 'https://example.com/sku.jpg',
      heroSubtitle: '春山新芽，慢火出香',
      heroTitle: '山雾茶社',
      modules: ['hero', 'coupon-strip'],
      showCouponStrip: true,
      showHero: true,
      showProductGrid: false
    })
  })
})
