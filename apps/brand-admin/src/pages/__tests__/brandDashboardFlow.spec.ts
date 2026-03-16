import { describe, expect, it } from 'vitest'

import {
  createBrandDashboardHighlights,
  createBrandMetricsCards,
  createBrandTrendSections,
  loadBrandDashboard
} from '../brandDashboardFlow'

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
        }),
        requestBrandTimeseries: async () => ({
          brandId: 'brand_002',
          granularity: 'hour',
          limit: 6,
          series: [
            {
              bucket: '2026-03-16T10:00:00Z',
              label: '10:00',
              metrics: {
                aiChatCount: 0,
                pv: 3,
                scanCount: 1,
                uv: 2
              },
              totalEvents: 4
            },
            {
              bucket: '2026-03-16T11:00:00Z',
              label: '11:00',
              metrics: {
                aiChatCount: 1,
                pv: 3,
                scanCount: 3,
                uv: 3
              },
              totalEvents: 9
            }
          ]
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
      highlights: [
        { label: '最近活跃时段', detail: '最近时段 11:00 共沉淀 9 条原始事件。' },
        { label: '互动摘要', detail: '当前累计 PV 6，AI 调用 0。' }
      ],
      selectedBrandId: 'brand_002',
      totalEvents: 13,
      trendSections: [
        {
          accent: 'forest',
          field: 'pv',
          label: 'PV 趋势',
          maxValue: 3,
          points: [
            { label: '10:00', value: 3, heightRatio: 1 },
            { label: '11:00', value: 3, heightRatio: 1 }
          ]
        },
        {
          accent: 'gold',
          field: 'aiChatCount',
          label: 'AI 调用趋势',
          maxValue: 1,
          points: [
            { label: '10:00', value: 0, heightRatio: 0 },
            { label: '11:00', value: 1, heightRatio: 1 }
          ]
        }
      ]
    })
  })

  it('builds trend sections and highlights from hourly series', () => {
    const sections = createBrandTrendSections([
      {
        label: '09:00',
        metrics: {
          aiChatCount: 1,
          pv: 2
        }
      },
      {
        label: '10:00',
        metrics: {
          aiChatCount: 0,
          pv: 1
        }
      }
    ])

    expect(sections).toEqual([
      {
        accent: 'forest',
        field: 'pv',
        label: 'PV 趋势',
        maxValue: 2,
        points: [
          { label: '09:00', value: 2, heightRatio: 1 },
          { label: '10:00', value: 1, heightRatio: 0.5 }
        ]
      },
      {
        accent: 'gold',
        field: 'aiChatCount',
        label: 'AI 调用趋势',
        maxValue: 1,
        points: [
          { label: '09:00', value: 1, heightRatio: 1 },
          { label: '10:00', value: 0, heightRatio: 0 }
        ]
      }
    ])

    expect(
      createBrandDashboardHighlights({
        cards: createBrandMetricsCards({
          aiChatCount: 1,
          phoneBindCount: 0,
          pv: 3,
          quizCompleteCount: 0,
          scanCount: 1,
          uv: 2
        }),
        series: [
          {
            label: '10:00',
            totalEvents: 4
          }
        ]
      })
    ).toEqual([
      { label: '最近活跃时段', detail: '最近时段 10:00 共沉淀 4 条原始事件。' },
      { label: '互动摘要', detail: '当前累计 PV 3，AI 调用 1。' }
    ])
  })
})
