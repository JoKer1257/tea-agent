import { describe, expect, it } from 'vitest'

import {
  createBrandDailyRollups,
  createDefaultBrandMetricsRollupRepository,
  createRollupExecutionResult,
  createRollupSchedulerStatus,
  createPlatformOverviewMetrics
} from '../brandMetricsRollupRepository.js'

describe('brand metrics rollup repository', () => {
  it('creates stable daily rollups for a brand', () => {
    expect(
      createBrandDailyRollups({
        brandId: 'brand_001',
        limit: 7,
        records: [
          { brand_id: 'brand_001', event: 'page_view', timestamp: '2026-03-15T09:00:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'scan', timestamp: '2026-03-15T09:30:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'ai_chat', timestamp: '2026-03-16T10:00:00Z', user_id: 'usr_2' },
          { brand_id: 'brand_002', event: 'page_view', timestamp: '2026-03-16T10:05:00Z', user_id: 'usr_9' }
        ]
      })
    ).toEqual({
      brandId: 'brand_001',
      limit: 7,
      rollups: [
        {
          brandId: 'brand_001',
          date: '2026-03-15',
          metrics: {
            aiChatCount: 0,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 0,
            pv: 1,
            quizCompleteCount: 0,
            scanCount: 1,
            uv: 1
          },
          totalEvents: 2
        },
        {
          brandId: 'brand_001',
          date: '2026-03-16',
          metrics: {
            aiChatCount: 1,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 0,
            pv: 0,
            quizCompleteCount: 0,
            scanCount: 0,
            uv: 1
          },
          totalEvents: 1
        }
      ]
    })
  })

  it('creates a platform overview from raw events', () => {
    expect(
      createPlatformOverviewMetrics({
        records: [
          { brand_id: 'brand_001', event: 'page_view', timestamp: '2026-03-15T09:00:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'scan', timestamp: '2026-03-15T09:30:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'ai_chat', timestamp: '2026-03-16T10:00:00Z', user_id: 'usr_2' },
          { brand_id: 'brand_002', event: 'page_view', timestamp: '2026-03-16T10:05:00Z', user_id: 'usr_9' }
        ]
      })
    ).toEqual({
      activeBrands: 2,
      metrics: {
        aiChatCount: 1,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 0,
        pv: 2,
        quizCompleteCount: 0,
        scanCount: 1,
        uv: 3
      },
      topBrands: [
        { brandId: 'brand_001', latestDate: '2026-03-16', totalEvents: 3 },
        { brandId: 'brand_002', latestDate: '2026-03-16', totalEvents: 1 }
      ],
      totalEvents: 4
    })
  })

  it('provides stable demo rollups and platform summary', () => {
    const repository = createDefaultBrandMetricsRollupRepository()

    expect(repository.getBrandDailyRollups({ brandId: 'brand_001', limit: 7 })).toEqual({
      brandId: 'brand_001',
      limit: 7,
      rollups: [
        {
          brandId: 'brand_001',
          date: '2026-03-16',
          metrics: {
            aiChatCount: 1,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 1,
            pv: 2,
            quizCompleteCount: 1,
            scanCount: 1,
            uv: 2
          },
          totalEvents: 6
        }
      ]
    })

    expect(repository.getPlatformOverview()).toEqual({
      activeBrands: 2,
      metrics: {
        aiChatCount: 1,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 1,
        pv: 3,
        quizCompleteCount: 1,
        scanCount: 1,
        uv: 3
      },
      topBrands: [
        { brandId: 'brand_001', latestDate: '2026-03-16', totalEvents: 6 },
        { brandId: 'brand_002', latestDate: '2026-03-16', totalEvents: 1 }
      ],
      totalEvents: 7
    })
  })

  it('summarizes rollup scheduling status from raw events', () => {
    expect(
      createRollupSchedulerStatus({
        now: '2026-03-18T00:30:00.000Z',
        records: [
          { brand_id: 'brand_001', timestamp: '2026-03-15T09:00:00Z' },
          { brand_id: 'brand_001', timestamp: '2026-03-17T09:00:00Z' },
          { brand_id: 'brand_002', timestamp: '2026-03-16T11:00:00Z' }
        ]
      })
    ).toEqual({
      collection: 'events_raw',
      lagDays: 1,
      lastFailureAt: null,
      lastSuccessAt: null,
      lastEventDate: '2026-03-17',
      nextRunAt: '2026-03-18T02:00:00.000Z',
      pendingDates: ['2026-03-18'],
      recommendedAction: 'run_daily_rollup',
      schedulerEnabled: true,
      totalRawEvents: 3
    })
  })

  it('builds daily rollup execution snapshots from raw events', () => {
    expect(
      createRollupExecutionResult({
        now: '2026-03-18T00:30:00.000Z',
        records: [
          { brand_id: 'brand_001', event: 'page_view', timestamp: '2026-03-17T09:00:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'scan', timestamp: '2026-03-17T09:30:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_002', event: 'page_view', timestamp: '2026-03-17T10:00:00Z', user_id: 'usr_9' }
        ]
      })
    ).toEqual({
      generatedAt: '2026-03-18T00:30:00.000Z',
      platformSnapshot: {
        activeBrands: 2,
        date: '2026-03-18',
        metrics: {
          aiChatCount: 0,
          couponUseCount: 0,
          lotteryDrawCount: 0,
          phoneBindCount: 0,
          pv: 2,
          quizCompleteCount: 0,
          scanCount: 1,
          uv: 2
        },
        topBrands: [
          { brandId: 'brand_001', latestDate: '2026-03-17', totalEvents: 2 },
          { brandId: 'brand_002', latestDate: '2026-03-17', totalEvents: 1 }
        ],
        totalEvents: 3
      },
      run: {
        brandId: null,
        collection: 'events_raw',
        dateFrom: null,
        dateTo: null,
        forceRebuild: false,
        runId: 'rollup_20260318003000000_all',
        startedAt: '2026-03-18T00:30:00.000Z',
        status: 'success'
      },
      rollupCount: 2,
      snapshots: [
        expect.objectContaining({
          brandId: 'brand_001',
          date: '2026-03-17',
          totalEvents: 2
        }),
        expect.objectContaining({
          brandId: 'brand_002',
          date: '2026-03-17',
          totalEvents: 1
        })
      ]
    })
  })

  it('tracks rollup history and supports scoped rollup execution options', () => {
    const repository = createDefaultBrandMetricsRollupRepository({
      eventDocuments: [
        { brand_id: 'brand_001', event: 'page_view', timestamp: '2026-03-16T09:00:00Z', user_id: 'usr_1' },
        { brand_id: 'brand_001', event: 'scan', timestamp: '2026-03-17T09:00:00Z', user_id: 'usr_1' },
        { brand_id: 'brand_002', event: 'page_view', timestamp: '2026-03-17T10:00:00Z', user_id: 'usr_9' }
      ]
    })

    const execution = repository.runDailyRollups({
      brandId: 'brand_001',
      dateFrom: '2026-03-17',
      dateTo: '2026-03-17',
      forceRebuild: true,
      now: '2026-03-17T12:00:00.000Z'
    })

    expect(execution).toMatchObject({
      platformSnapshot: {
        totalEvents: 1
      },
      run: {
        brandId: 'brand_001',
        dateFrom: '2026-03-17',
        dateTo: '2026-03-17',
        forceRebuild: true
      },
      rollupCount: 1
    })

    expect(
      repository.getRollupSchedulerStatus()
    ).toMatchObject({
      lastSuccessAt: '2026-03-17T12:00:00.000Z'
    })

    expect(
      repository.listRollupHistory({
        brandId: 'brand_001',
        limit: 5
      })
    ).toMatchObject({
      limit: 5,
      total: 1,
      items: [
        expect.objectContaining({
          brandId: 'brand_001',
          dateFrom: '2026-03-17',
          dateTo: '2026-03-17',
          forceRebuild: true,
          status: 'success'
        })
      ]
    })
  })
})
