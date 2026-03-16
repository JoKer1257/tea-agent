import { describe, expect, it } from 'vitest'

import { createBrandMetricsCards, loadBrandDashboard } from '../brandDashboardFlow'

describe('brand dashboard flow', () => {
  it('maps overview metrics into stable KPI cards', () => {
    expect(
      createBrandMetricsCards({
        aiChatCount: 1,
        phoneBindCount: 2,
        pv: 8,
        quizCompleteCount: 3,
        scanCount: 5,
        uv: 4
      })
    ).toEqual([
      { label: 'PV', testId: 'brand-dashboard-card-pv', value: 8 },
      { label: 'UV', testId: 'brand-dashboard-card-uv', value: 4 },
      { label: '扫码量', testId: 'brand-dashboard-card-scan', value: 5 },
      { label: 'AI 调用', testId: 'brand-dashboard-card-ai', value: 1 },
      { label: '问卷完成', testId: 'brand-dashboard-card-quiz', value: 3 },
      { label: '绑定量', testId: 'brand-dashboard-card-bind', value: 2 }
    ])
  })

  it('loads dashboard cards for the selected brand', async () => {
    await expect(
      loadBrandDashboard({
        brandId: 'brand_002',
        loadBrandCatalogFn: async () => ({
          brands: [
            { brandId: 'brand_001', brandName: '山雾茶社' },
            { brandId: 'brand_002', brandName: '潮汐茶铺' }
          ]
        }),
        requestBrandOverviewMetrics: async () => ({
          brandId: 'brand_002',
          metrics: {
            aiChatCount: 0,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 1,
            pv: 6,
            quizCompleteCount: 2,
            scanCount: 4,
            uv: 3
          },
          totalEvents: 13
        })
      })
    ).resolves.toEqual({
      brands: [
        { brandId: 'brand_001', brandName: '山雾茶社' },
        { brandId: 'brand_002', brandName: '潮汐茶铺' }
      ],
      cards: [
        { label: 'PV', testId: 'brand-dashboard-card-pv', value: 6 },
        { label: 'UV', testId: 'brand-dashboard-card-uv', value: 3 },
        { label: '扫码量', testId: 'brand-dashboard-card-scan', value: 4 },
        { label: 'AI 调用', testId: 'brand-dashboard-card-ai', value: 0 },
        { label: '问卷完成', testId: 'brand-dashboard-card-quiz', value: 2 },
        { label: '绑定量', testId: 'brand-dashboard-card-bind', value: 1 }
      ],
      selectedBrandId: 'brand_002',
      totalEvents: 13
    })
  })
})
