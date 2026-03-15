import { describe, expect, it } from 'vitest'

import { createHttpRouteRegistry } from '../routeRegistry.js'

describe('http route registry', () => {
  it('binds event routes to collect handlers', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toEqual(
      expect.arrayContaining(['events.collect', 'events.collect-batch'])
    )

    expect(
      registry['events.collect']({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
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
      accepted: 1,
      requestId: 'req_1',
      status: 'accepted'
    })

    expect(
      registry['events.collect-batch']({
        body: {
          events: [
            {
              event: 'page_view',
              timestamp: '2026-03-15T10:00:00Z'
            },
            {
              event: 'quiz_start',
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
    ).toEqual({
      accepted: 2,
      requestId: 'req_batch_1',
      status: 'accepted'
    })
  })
})
