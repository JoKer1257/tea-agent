import { describe, expect, it } from 'vitest'

import {
  createPlatformAlerts,
  createPlatformCards,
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
      topBrands: [
        {
          brandId: 'brand_001',
          latestDate: '2026-03-16',
          totalEvents: 6
        }
      ]
    })
  })
})
