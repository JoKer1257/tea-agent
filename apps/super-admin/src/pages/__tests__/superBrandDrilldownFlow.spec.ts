import { describe, expect, it } from 'vitest'

import {
  createSuperBrandDrilldownCards,
  loadSuperBrandDrilldown
} from '../superBrandDrilldownFlow'

describe('super brand drilldown flow', () => {
  it('maps brand state into stable summary cards', () => {
    expect(
      createSuperBrandDrilldownCards({
        activities: [{ title: '运行时配置已发布' }, { title: '模板授权影响发布' }],
        brand: {
          latestDraftVersion: 14,
          latestPublishedVersion: 12
        },
        grants: [
          { status: 'active' },
          { status: 'active' },
          { status: 'revoked' }
        ]
      })
    ).toEqual([
      { label: '最新草稿', testId: 'super-brand-drilldown-card-draft', value: 14 },
      { label: '最新发布', testId: 'super-brand-drilldown-card-published', value: 12 },
      { label: '有效模板', testId: 'super-brand-drilldown-card-grants', value: 2 },
      { label: '最近动作', testId: 'super-brand-drilldown-card-activities', value: 2 }
    ])
  })

  it('loads a super brand drilldown bundle from catalog, grants, and activity flows', async () => {
    await expect(
      loadSuperBrandDrilldown({
        brandId: 'brand_001',
        loadAdminActivityLogFn: async () => ({
          items: [
            {
              detail: '当前最新发布版本 v14，可继续预览和回滚。',
              testId: 'activity_1',
              title: '运行时配置已发布'
            }
          ]
        }),
        loadSuperBrandCatalogFn: async () => ({
          brands: [
            {
              brandId: 'brand_001',
              brandName: '山雾茶社',
              latestDraftVersion: 14,
              latestPublishedVersion: 12,
              status: 'active',
              templateId: 'classic-landing'
            }
          ]
        }),
        loadTemplateGrantsFn: async () => ({
          grants: [
            {
              status: 'active',
              templateId: 'classic-landing',
              templateName: '经典品牌主页'
            },
            {
              status: 'revoked',
              templateId: 'flash-sale',
              templateName: '快闪促销模板'
            }
          ]
        })
      })
    ).resolves.toEqual({
      activities: [
        {
          detail: '当前最新发布版本 v14，可继续预览和回滚。',
          testId: 'activity_1',
          title: '运行时配置已发布'
        }
      ],
      brand: {
        brandId: 'brand_001',
        brandName: '山雾茶社',
        latestDraftVersion: 14,
        latestPublishedVersion: 12,
        status: 'active',
        templateId: 'classic-landing'
      },
      cards: [
        { label: '最新草稿', testId: 'super-brand-drilldown-card-draft', value: 14 },
        { label: '最新发布', testId: 'super-brand-drilldown-card-published', value: 12 },
        { label: '有效模板', testId: 'super-brand-drilldown-card-grants', value: 1 },
        { label: '最近动作', testId: 'super-brand-drilldown-card-activities', value: 1 }
      ],
      grants: [
        {
          status: 'active',
          templateId: 'classic-landing',
          templateName: '经典品牌主页'
        },
        {
          status: 'revoked',
          templateId: 'flash-sale',
          templateName: '快闪促销模板'
        }
      ],
      missing: false
    })
  })
})
