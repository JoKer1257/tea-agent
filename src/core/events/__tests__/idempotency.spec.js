import { describe, expect, it } from 'vitest'

import {
  EVENT_BATCH_LIMIT,
  EVENT_NAME_WHITELIST,
  buildEventBatch,
  buildIdempotencyRecord,
  createIdempotencyCacheKey,
  isEventBatchWithinLimit,
  isTrackedEventAllowed
} from '../idempotency.js'

describe('events idempotency middleware', () => {
  it('declares the phase 0 event whitelist and batch limit', () => {
    expect(EVENT_BATCH_LIMIT).toBe(20)
    expect(EVENT_NAME_WHITELIST).toEqual(
      expect.arrayContaining([
        'scan',
        'page_view',
        'quiz_start',
        'quiz_complete',
        'ai_chat',
        'lottery_draw',
        'phone_bind',
        'coupon_use'
      ])
    )
  })

  it('builds stable idempotency cache keys and records', () => {
    expect(createIdempotencyCacheKey({ idempotencyKey: 'uuid-1', userId: 'usr_1' })).toBe(
      'idempotency:usr_1:uuid-1'
    )

    expect(
      buildIdempotencyRecord({
        response: { ok: true },
        status: 'succeeded'
      })
    ).toEqual({
      response: { ok: true },
      status: 'succeeded',
      ttlSeconds: 600
    })
  })

  it('validates event names and batch size', () => {
    expect(isTrackedEventAllowed('page_view')).toBe(true)
    expect(isTrackedEventAllowed('gift_shop_view')).toBe(false)
    expect(isEventBatchWithinLimit(new Array(20).fill({ event: 'page_view' }))).toBe(true)
    expect(isEventBatchWithinLimit(new Array(21).fill({ event: 'page_view' }))).toBe(false)
  })

  it('builds a normalized batch payload', () => {
    expect(
      buildEventBatch({
        brandId: 'brand_001',
        events: [{ event: 'page_view', properties: { page: '/home' } }],
        userId: 'usr_1'
      })
    ).toEqual({
      brand_id: 'brand_001',
      events: [{ event: 'page_view', properties: { page: '/home' } }],
      user_id: 'usr_1'
    })
  })
})
