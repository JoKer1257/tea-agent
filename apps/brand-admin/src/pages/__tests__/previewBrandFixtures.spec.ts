import { describe, expect, it } from 'vitest'

import {
  createFixtureSelectorOptions,
  getPreviewBrandFixture
} from '../previewBrandFixtures'

describe('preview brand fixtures', () => {
  it('returns named brand fixtures and selector options', () => {
    expect(getPreviewBrandFixture('mountain-mist')).toEqual({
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
