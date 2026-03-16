import { describe, expect, it } from 'vitest'

import {
  createBrandOverviewMetrics,
  createDefaultBrandMetricsRepository
} from '../brandMetricsRepository.js'

describe('brand metrics repository', () => {
  it('aggregates stable KPI counters from raw event documents', () => {
    expect(
      createBrandOverviewMetrics({
        brandId: 'brand_001',
        records: [
          { brand_id: 'brand_001', event: 'page_view', user_id: 'usr_1' },
          { brand_id: 'brand_001', event: 'page_view', user_id: 'usr_2' },
          { brand_id: 'brand_001', event: 'scan', user_id: 'usr_2' },
          { brand_id: 'brand_001', event: 'ai_chat', user_id: 'usr_1' },
          { brand_id: 'brand_002', event: 'page_view', user_id: 'usr_9' }
        ]
      })
    ).toEqual({
      brandId: 'brand_001',
      metrics: {
        aiChatCount: 1,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 0,
        pv: 2,
        quizCompleteCount: 0,
        scanCount: 1,
        uv: 2
      },
      totalEvents: 4
    })
  })

  it('provides a stable default demo dataset for the admin dashboard', () => {
    const repository = createDefaultBrandMetricsRepository()

    expect(
      repository.getBrandOverview({
        brandId: 'brand_001'
      })
    ).toEqual({
      brandId: 'brand_001',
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
    })
  })
})
