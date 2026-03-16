import { describe, expect, it } from 'vitest'

import {
  createDefaultEventsRepository,
  createInMemoryEventsSink
} from '../eventsRepository.js'

describe('events repository', () => {
  it('normalizes and stores a single event record through the sink contract', async () => {
    const sink = createInMemoryEventsSink()
    const repository = createDefaultEventsRepository({
      sink
    })

    await expect(
      repository.collectEvent({
        body: {
          brand_id: 'brand_001',
          client_id: 'device_001',
          event: 'page_view',
          timestamp: '2026-03-16T08:30:00Z'
        },
        now: '2026-03-16T08:30:01Z',
        requestId: 'req_collect_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).resolves.toEqual({
      accepted: 1,
      requestId: 'req_collect_1',
      status: 'accepted'
    })

    expect(sink.listRecords()).toEqual([
      expect.objectContaining({
        brand_id: 'brand_001',
        event: 'page_view',
        request_id: 'req_collect_1',
        user_id: 'usr_1'
      })
    ])
  })

  it('rejects unsupported events before writing to the sink', async () => {
    const sink = createInMemoryEventsSink()
    const repository = createDefaultEventsRepository({
      sink
    })

    await expect(
      repository.collectEvent({
        body: {
          brand_id: 'brand_001',
          event: 'gift_shop_view',
          timestamp: '2026-03-16T08:30:00Z'
        },
        now: '2026-03-16T08:30:01Z',
        requestId: 'req_collect_invalid',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).rejects.toMatchObject({
      code: 'unsupported_event',
      status: 422
    })

    expect(sink.listRecords()).toEqual([])
  })

  it('rejects oversized event batches before persisting raw events', async () => {
    const repository = createDefaultEventsRepository()

    await expect(
      repository.collectBatch({
        body: {
          brand_id: 'brand_001',
          events: new Array(21).fill({
            event: 'page_view',
            timestamp: '2026-03-16T08:30:00Z'
          })
        },
        now: '2026-03-16T08:30:01Z',
        requestId: 'req_collect_batch_invalid',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).rejects.toMatchObject({
      code: 'batch_limit_exceeded',
      status: 422
    })
  })
})
