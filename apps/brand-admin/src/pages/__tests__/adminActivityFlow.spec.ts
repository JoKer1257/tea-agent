import { describe, expect, it } from 'vitest'

import { loadAdminActivityLog, loadLiveAdminActivityLog } from '../adminActivityFlow'

describe('admin activity flow', () => {
  it('returns all activity items when no brand is specified', () => {
    const result = loadAdminActivityLog({
      createActivityLog: () => [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_002', title: '有草稿待发布' }
      ]
    })

    expect(result).toEqual({
      brandId: undefined,
      items: [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_002', title: '有草稿待发布' }
      ]
    })
  })

  it('filters activity items for a specific brand', () => {
    const result = loadAdminActivityLog({
      brandId: 'brand_001',
      createActivityLog: () => [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_002', title: '有草稿待发布' },
        { brandId: 'brand_001', title: '模板授权影响发布' }
      ]
    })

    expect(result).toEqual({
      brandId: 'brand_001',
      items: [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_001', title: '模板授权影响发布' }
      ]
    })
  })

  it('builds activity items from live-capable brand and template grant sources', async () => {
    const result = await loadLiveAdminActivityLog({
      loadBrandCatalogFn: async () => ({
        brands: [
          {
            brandId: 'brand_001',
            brandName: '山雾茶社',
            latestDraftVersion: 14,
            latestPublishedVersion: 14
          },
          {
            brandId: 'brand_002',
            brandName: '潮汐茶铺',
            latestDraftVersion: 4,
            latestPublishedVersion: 2
          }
        ]
      }),
      loadTemplateGrantsFn: async ({ brandId } = {}) => ({
        grants:
          brandId === 'brand_001'
            ? [
                { status: 'active', templateId: 'classic-landing', templateName: '经典品牌主页' },
                { status: 'revoked', templateId: 'flash-sale', templateName: '快闪促销模板' }
              ]
            : [{ status: 'active', templateId: 'coastal-story', templateName: '海岸叙事模板' }]
      })
    })

    expect(result.items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          brandId: 'brand_001',
          title: '运行时配置已发布'
        }),
        expect.objectContaining({
          brandId: 'brand_002',
          title: '有草稿待发布'
        }),
        expect.objectContaining({
          brandId: 'brand_001',
          title: '模板授权影响发布'
        })
      ])
    )
  })

  it('loads activity items from an admin activity request executor when provided', async () => {
    const result = await loadLiveAdminActivityLog({
      requestAdminActivityLog: async () => ({
        brandId: 'brand_001',
        items: [
          {
            badge: '已发布',
            brandId: 'brand_001',
            brandName: '山雾茶社',
            detail: '当前最新发布版本 v14，可继续预览和回滚。',
            testId: 'brand-admin-activity-published-brand_001',
            title: '运行时配置已发布'
          }
        ]
      })
    })

    expect(result).toEqual({
      brandId: 'brand_001',
      items: [
        {
          badge: '已发布',
          brandId: 'brand_001',
          brandName: '山雾茶社',
          detail: '当前最新发布版本 v14，可继续预览和回滚。',
          testId: 'brand-admin-activity-published-brand_001',
          title: '运行时配置已发布'
        }
      ]
    })
  })
})
