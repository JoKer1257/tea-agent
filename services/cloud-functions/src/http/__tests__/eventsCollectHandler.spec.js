import { describe, expect, it } from 'vitest'

import {
  buildCollectBatchRecords,
  buildCollectRecord,
  validateCollectOwnership
} from '../eventsCollectHandler.js'

describe('events collect handler', () => {
  it('validates brand ownership against the consumer token payload', () => {
    expect(
      validateCollectOwnership({
        body: {
          brand_id: 'brand_001'
        },
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({ valid: true })

    expect(
      validateCollectOwnership({
        body: {
          brand_id: 'brand_002'
        },
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      valid: false,
      reason: 'brand_scope_mismatch'
    })
  })

  it('builds a normalized raw event record with server fields', () => {
    expect(
      buildCollectRecord({
        body: {
          brand_id: 'brand_001',
          client_id: 'device_1',
          event: 'page_view',
          properties: {
            duration_ms: 3200,
            page: '/pages/home/index'
          },
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      brand_id: 'brand_001',
      client_id: 'device_1',
      date: '2026-03-15',
      event: 'page_view',
      hour: 10,
      properties: {
        duration_ms: 3200,
        page: '/pages/home/index'
      },
      request_id: 'req_1',
      server_timestamp: '2026-03-15T10:00:01Z',
      timestamp: '2026-03-15T10:00:00Z',
      user_id: 'usr_1'
    })
  })

  it('builds batch records using token scoped brand and user ids', () => {
    expect(
      buildCollectBatchRecords({
        body: {
          events: [
            {
              event: 'page_view',
              properties: {
                page: '/pages/home/index'
              },
              timestamp: '2026-03-15T10:00:00Z'
            },
            {
              event: 'quiz_start',
              properties: {
                quiz_id: 'quiz_1'
              },
              timestamp: '2026-03-15T10:00:05Z'
            }
          ]
        },
        now: '2026-03-15T10:00:10Z',
        requestId: 'req_batch_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual([
      {
        brand_id: 'brand_001',
        date: '2026-03-15',
        event: 'page_view',
        hour: 10,
        properties: {
          page: '/pages/home/index'
        },
        request_id: 'req_batch_1',
        server_timestamp: '2026-03-15T10:00:10Z',
        timestamp: '2026-03-15T10:00:00Z',
        user_id: 'usr_1'
      },
      {
        brand_id: 'brand_001',
        date: '2026-03-15',
        event: 'quiz_start',
        hour: 10,
        properties: {
          quiz_id: 'quiz_1'
        },
        request_id: 'req_batch_1',
        server_timestamp: '2026-03-15T10:00:10Z',
        timestamp: '2026-03-15T10:00:05Z',
        user_id: 'usr_1'
      }
    ])
  })
})
