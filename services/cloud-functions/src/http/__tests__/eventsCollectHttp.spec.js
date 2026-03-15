import { describe, expect, it } from 'vitest'

import {
  createCollectBatchHttpInput,
  createCollectHttpInput,
  createCollectResponse,
  validateCollectBatchSize,
  validateCollectEventName
} from '../eventsCollect.js'

describe('events collect http adapter', () => {
  it('builds stable request bodies for single and batch collect endpoints', () => {
    expect(
      createCollectHttpInput({
        brandId: 'brand_001',
        event: 'page_view',
        userId: 'usr_1'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        event: 'page_view',
        user_id: 'usr_1'
      }
    })

    expect(
      createCollectBatchHttpInput({
        brandId: 'brand_001',
        events: [{ event: 'page_view' }],
        userId: 'usr_1'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        events: [{ event: 'page_view' }],
        user_id: 'usr_1'
      }
    })
  })

  it('validates event names and batch size using the phase 0 rules', () => {
    expect(validateCollectEventName('page_view')).toEqual({ valid: true })
    expect(validateCollectEventName('gift_shop_view')).toEqual({
      valid: false,
      reason: 'unsupported_event'
    })
    expect(validateCollectBatchSize(new Array(20).fill({ event: 'page_view' }))).toEqual({
      valid: true
    })
    expect(validateCollectBatchSize(new Array(21).fill({ event: 'page_view' }))).toEqual({
      valid: false,
      reason: 'batch_limit_exceeded'
    })
  })

  it('builds a normalized collect response envelope', () => {
    expect(
      createCollectResponse({
        accepted: 1,
        requestId: 'req_1'
      })
    ).toEqual({
      accepted: 1,
      requestId: 'req_1',
      status: 'accepted'
    })
  })
})
