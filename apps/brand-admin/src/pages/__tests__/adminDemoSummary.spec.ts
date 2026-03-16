import { describe, expect, it } from 'vitest'

import {
  createAdminActivityLog,
  createAdminDemoSummary,
  createAdminReleaseSnapshot,
  createBrandAdminDemoLinks
} from '../adminDemoSummary'

describe('admin demo summary helper', () => {
  it('derives stable counts from the brand admin demo links', () => {
    const links = createBrandAdminDemoLinks()

    expect(createAdminDemoSummary(links)).toEqual({
      demoCount: 4,
      placeholderCount: 0,
      totalCount: 4
    })
  })

  it('derives release readiness metrics from brand, version, and template grant sources', () => {
    expect(
      createAdminReleaseSnapshot({
        brands: [
          { brandId: 'brand_001', status: 'active' },
          { brandId: 'brand_002', status: 'active' }
        ],
        templateGrantGroups: [
          {
            brandId: 'brand_001',
            grants: [
              { status: 'active', templateId: 'classic-landing' },
              { status: 'revoked', templateId: 'flash-sale' }
            ]
          },
          {
            brandId: 'brand_002',
            grants: [{ status: 'active', templateId: 'coastal-story' }]
          }
        ],
        versionStates: [
          { brandId: 'brand_001', latestDraftVersion: 7, latestPublishedVersion: 5 },
          { brandId: 'brand_002', latestDraftVersion: 3, latestPublishedVersion: 2 }
        ]
      })
    ).toEqual({
      activeBrandCount: 2,
      activeTemplateGrantCount: 2,
      brandsWithPublishedConfig: 2,
      latestPublishedVersion: 5,
      revokedTemplateGrantCount: 1,
      rollbackReadyCount: 2
    })
  })

  it('creates a stable recent activity log for admin release actions', () => {
    expect(
      createAdminActivityLog({
        brands: [
          { brandId: 'brand_001', brandName: '山雾茶社' },
          { brandId: 'brand_002', brandName: '潮汐茶铺' }
        ],
        templateGrantGroups: [
          {
            brandId: 'brand_001',
            grants: [
              { status: 'active', templateId: 'classic-landing', templateName: '经典品牌主页' },
              { status: 'revoked', templateId: 'flash-sale', templateName: '快闪促销模板' }
            ]
          },
          {
            brandId: 'brand_002',
            grants: [{ status: 'active', templateId: 'coastal-story', templateName: '山海故事模板' }]
          }
        ],
        versionStates: [
          { brandId: 'brand_001', latestDraftVersion: 14, latestPublishedVersion: 14 },
          { brandId: 'brand_002', latestDraftVersion: 4, latestPublishedVersion: 2 }
        ]
      })
    ).toEqual(
      expect.arrayContaining([
        {
          badge: '已发布',
          brandId: 'brand_001',
          brandName: '山雾茶社',
          detail: '当前最新发布版本 v14，可继续预览和回滚。',
          testId: 'brand-admin-activity-published-brand_001',
          title: '运行时配置已发布'
        },
        {
          badge: '待发布',
          brandId: 'brand_002',
          brandName: '潮汐茶铺',
          detail: '存在更高草稿版本 v4，建议确认后完成发布。',
          testId: 'brand-admin-activity-draft-brand_002',
          title: '有草稿待发布'
        },
        {
          badge: '风险',
          brandId: 'brand_001',
          brandName: '山雾茶社',
          detail: '模板「快闪促销模板」已吊销，后续使用该模板发布会被拦截。',
          testId: 'brand-admin-activity-grant-brand_001',
          title: '模板授权影响发布'
        }
      ])
    )
  })
})
