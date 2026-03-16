import { describe, expect, it } from 'vitest'

import {
  createSuperBrandCatalogCards,
  loadSuperBrandCatalog
} from '../superBrandCatalogFlow'

describe('super brand catalog flow', () => {
  it('maps brand catalog into stable summary cards', () => {
    expect(
      createSuperBrandCatalogCards({
        brands: [
          {
            brandId: 'brand_001',
            brandName: '山雾茶社',
            latestDraftVersion: 14,
            latestPublishedVersion: 12,
            status: 'active',
            templateId: 'classic-landing'
          },
          {
            brandId: 'brand_002',
            brandName: '海雾茶屋',
            latestDraftVersion: 3,
            latestPublishedVersion: null,
            status: 'active',
            templateId: 'coastal-story'
          }
        ]
      })
    ).toEqual([
      { label: '品牌总数', testId: 'super-brand-card-total', value: 2 },
      { label: '已发布品牌', testId: 'super-brand-card-published', value: 1 },
      { label: '仅草稿品牌', testId: 'super-brand-card-draft-only', value: 1 }
    ])
  })

  it('loads the super brand catalog using an injected request handler', async () => {
    await expect(
      loadSuperBrandCatalog({
        requestBrandCatalog: async () => ({
          brands: [
            {
              brandId: 'brand_001',
              brandName: '山雾茶社',
              latestDraftVersion: 14,
              latestPublishedVersion: 12,
              status: 'active',
              templateId: 'classic-landing'
            }
          ],
          total: 1
        })
      })
    ).resolves.toEqual({
      brands: [
        {
          brandId: 'brand_001',
          brandName: '山雾茶社',
          latestDraftVersion: 14,
          latestPublishedVersion: 12,
          status: 'active',
          templateId: 'classic-landing'
        }
      ],
      cards: [
        { label: '品牌总数', testId: 'super-brand-card-total', value: 1 },
        { label: '已发布品牌', testId: 'super-brand-card-published', value: 1 },
        { label: '仅草稿品牌', testId: 'super-brand-card-draft-only', value: 0 }
      ],
      total: 1
    })
  })
})
