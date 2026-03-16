import { describe, expect, it } from 'vitest'

import {
  createPlatformAlerts,
  createPlatformBrandComparisonRows,
  createPlatformCards,
  createPlatformSchedulerSummary,
  loadSuperPlatformBrandComparison,
  loadSuperPlatformDashboard
} from '../superPlatformDashboardFlow'

describe('super platform dashboard flow', () => {
  it('maps platform overview into stable cards and alerts', () => {
    const overview = {
      activeBrands: 3,
      metrics: {
        aiChatCount: 4,
        pv: 18,
        uv: 9
      },
      totalEvents: 25
    }

    expect(createPlatformCards(overview)).toEqual([
      { label: '活跃品牌', testId: 'super-platform-card-brands', value: 3 },
      { label: '总事件数', testId: 'super-platform-card-events', value: 25 },
      { label: '平台 PV', testId: 'super-platform-card-pv', value: 18 },
      { label: '平台 UV', testId: 'super-platform-card-uv', value: 9 }
    ])

    expect(createPlatformAlerts(overview)).toEqual([
      { label: '品牌覆盖', detail: '当前共有 3 个活跃品牌接入运行时配置链路。' },
      { label: '互动摘要', detail: '平台累计事件 25 条，其中 AI 调用 4 次。' }
    ])
  })

  it('loads the platform dashboard using an injected request handler', async () => {
    await expect(
      loadSuperPlatformDashboard({
        requestBrandRollups: async () => ({
          rollups: []
        }),
        requestPlatformOverview: async () => ({
          activeBrands: 2,
          metrics: {
            aiChatCount: 1,
            pv: 8,
            uv: 5
          },
          topBrands: [
            {
              brandId: 'brand_001',
              latestDate: '2026-03-16',
              totalEvents: 6
            }
          ],
          totalEvents: 9
        }),
        requestRollupHistory: async () => ({
          history: []
        }),
        requestRollupStatus: async () => ({
          lagDays: 0,
          pendingDates: [],
          schedulerEnabled: true
        })
      })
    ).resolves.toEqual({
      alerts: [
        { label: '品牌覆盖', detail: '当前共有 2 个活跃品牌接入运行时配置链路。' },
        { label: '互动摘要', detail: '平台累计事件 9 条，其中 AI 调用 1 次。' }
      ],
      cards: [
        { label: '活跃品牌', testId: 'super-platform-card-brands', value: 2 },
        { label: '总事件数', testId: 'super-platform-card-events', value: 9 },
        { label: '平台 PV', testId: 'super-platform-card-pv', value: 8 },
        { label: '平台 UV', testId: 'super-platform-card-uv', value: 5 }
      ],
      overview: {
        activeBrands: 2,
        metrics: {
          aiChatCount: 1,
          pv: 8,
          uv: 5
        },
        topBrands: [
          {
            brandId: 'brand_001',
            latestDate: '2026-03-16',
            totalEvents: 6
          }
        ],
        totalEvents: 9
      },
      schedulerSummary: {
        lagDays: 0,
        lastRunAt: '--',
        lastRunStatus: 'unknown',
        pendingDates: [],
        pendingDatesCount: 0,
        schedulerEnabled: true
      },
      topBrands: [
        {
          brandId: 'brand_001',
          latestDate: '2026-03-16',
          totalEvents: 6
        }
      ]
    })
  })

  it('builds comparison rows and scheduler summary for platform brands', async () => {
    await expect(
      loadSuperPlatformBrandComparison({
        requestBrandRollups: async ({ brandId }) => ({
          brandId,
          rollups: [
            {
              date: '2026-03-15',
              metrics: { aiChatCount: 1, pv: 4, uv: 2 },
              totalEvents: 5
            },
            {
              date: '2026-03-16',
              metrics: { aiChatCount: 2, pv: 6, uv: 3 },
              totalEvents: 8
            }
          ]
        }),
        requestPlatformOverview: async () => ({
          activeBrands: 1,
          metrics: { aiChatCount: 3, pv: 10, uv: 5 },
          topBrands: [
            {
              brandId: 'brand_001',
              latestDate: '2026-03-16',
              totalEvents: 20
            }
          ],
          totalEvents: 20
        }),
        requestRollupHistory: async () => ({
          history: [
            {
              startedAt: '2026-03-16T12:00:00.000Z',
              status: 'success'
            }
          ]
        }),
        requestRollupStatus: async () => ({
          lagDays: 1,
          pendingDates: ['2026-03-16'],
          schedulerEnabled: true
        })
      })
    ).resolves.toEqual({
      overview: {
        activeBrands: 1,
        metrics: { aiChatCount: 3, pv: 10, uv: 5 },
        topBrands: [
          {
            brandId: 'brand_001',
            latestDate: '2026-03-16',
            totalEvents: 20
          }
        ],
        totalEvents: 20
      },
      rows: [
        {
          aiChatCount7d: 3,
          brandId: 'brand_001',
          latestDate: '2026-03-16',
          pv7d: 10,
          totalEvents: 20,
          totalEvents7d: 13,
          uv7d: 5
        }
      ],
      schedulerSummary: {
        lagDays: 1,
        lastRunAt: '2026-03-16T12:00:00.000Z',
        lastRunStatus: 'success',
        pendingDates: ['2026-03-16'],
        pendingDatesCount: 1,
        schedulerEnabled: true
      }
    })

    expect(
      createPlatformBrandComparisonRows({
        overview: {
          topBrands: [
            {
              brandId: 'brand_001',
              latestDate: '2026-03-16',
              totalEvents: 10
            }
          ]
        },
        rollupsByBrand: {
          brand_001: [
            {
              metrics: {
                aiChatCount: 1,
                pv: 2,
                uv: 3
              },
              totalEvents: 5
            }
          ]
        }
      })
    ).toEqual([
      {
        aiChatCount7d: 1,
        brandId: 'brand_001',
        latestDate: '2026-03-16',
        pv7d: 2,
        totalEvents: 10,
        totalEvents7d: 5,
        uv7d: 3
      }
    ])

    expect(
      createPlatformSchedulerSummary({
        history: [],
        status: {
          lagDays: 2,
          pendingDates: ['2026-03-16', '2026-03-17'],
          schedulerEnabled: false
        }
      })
    ).toEqual({
      lagDays: 2,
      lastRunAt: '--',
      lastRunStatus: 'unknown',
      pendingDates: ['2026-03-16', '2026-03-17'],
      pendingDatesCount: 2,
      schedulerEnabled: false
    })
  })
})
