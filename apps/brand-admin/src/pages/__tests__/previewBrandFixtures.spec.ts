import { describe, expect, it } from 'vitest'

import {
  createFixtureSelectorOptions,
  getPreviewBrandFixture
} from '../previewBrandFixtures'

describe('preview brand fixtures', () => {
  it('returns named brand fixtures and selector options', () => {
    expect(getPreviewBrandFixture('mountain-mist')).toEqual({
      aiName: '山雾茶灵',
      aiWelcome: '欢迎来到山雾茶社，先告诉我你今天想喝得清一点还是醇一点。',
      brandId: 'brand_001',
      brandName: '山雾茶社',
      draftVersion: 7,
      slogan: '春山新芽，慢火出香',
      templateId: 'classic-landing'
    })

    expect(createFixtureSelectorOptions()).toEqual([
      {
        label: '山雾茶社',
        value: 'mountain-mist'
      },
      {
        label: '潮汐茶铺',
        value: 'tidal-tea'
      }
    ])
  })
})
