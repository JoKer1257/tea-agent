import { describe, expect, it } from 'vitest'

import {
  createBrandTimeseriesMetrics,
  createDefaultBrandMetricsTimeseriesRepository
} from '../brandMetricsTimeseriesRepository.js'

describe('brand metrics timeseries repository', () => {
  it('aggregates hourly series from raw event documents', () => {
    expect(
      createBrandTimeseriesMetrics({
        brandId: 'brand_001',
        granularity: 'hour',
        limit: 6,
        records: [
          { brand_id: 'brand_001', event: 'page_view', timestamp: '2026-03-16T09:00:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'scan', timestamp: '2026-03-16T09:10:00Z', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'page_view', timestamp: '2026-03-16T10:01:00Z', user_id: 'usr_2' },
          { brand_id: 'brand_001', event: 'ai_chat', timestamp: '2026-03-16T10:03:00Z', user_id: 'usr_2' },
          { brand_id: 'brand_002', event: 'page_view', timestamp: '2026-03-16T10:05:00Z', user_id: 'usr_9' }
        ]
      })
    ).toEqual({
      brandId: 'brand_001',
      granularity: 'hour',
      limit: 6,
      series: [
        {
          bucket: '2026-03-16T09:00:00Z',
          label: '09:00',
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
          bucket: '2026-03-16T10:00:00Z',
          label: '10:00',
          metrics: {
            aiChatCount: 1,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 0,
            pv: 1,
            quizCompleteCount: 0,
            scanCount: 0,
            uv: 1
          },
          totalEvents: 2
        }
      ]
    })
  })

  it('provides a stable default timeseries dataset for demo charts', () => {
    const repository = createDefaultBrandMetricsTimeseriesRepository()

    expect(
      repository.getBrandTimeseries({
        brandId: 'brand_001',
        granularity: 'hour',
        limit: 6
      })
    ).toEqual({
      brandId: 'brand_001',
      granularity: 'hour',
      limit: 6,
      series: [
        {
          bucket: '2026-03-16T09:00:00Z',
          label: '09:00',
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
  })
})
