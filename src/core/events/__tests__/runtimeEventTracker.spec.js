import { describe, expect, it, vi } from 'vitest'

import {
  createConsumerEventsCloudBaseEnv,
  createEventTsBucket,
  createPageViewEventRecord,
  createRuntimeBusinessEventRecord,
  createRuntimeEventIdempotencyKey,
  createRuntimeEventRequestHandlers,
  createRuntimePageEventTracker,
  resolveRuntimeClientId
} from '../runtimeEventTracker.js'

describe('runtime event tracker', () => {
  it('maps VITE CloudBase event env vars into consumer env keys', () => {
    expect(
      createConsumerEventsCloudBaseEnv({
        VITE_CLOUDBASE_ENV_ID: 'env_demo',
        VITE_CLOUDBASE_EVENTS_COLLECTION: 'events_live',
        VITE_CLOUDBASE_REGION: 'ap-shanghai'
      })
    ).toEqual({
      CLOUDBASE_ENV_ID: 'env_demo',
      CLOUDBASE_EVENTS_COLLECTION: 'events_live',
      CLOUDBASE_REGION: 'ap-shanghai'
    })
  })

  it('persists a stable runtime client id in storage', () => {
    const storage = {
      getItem: vi.fn(() => null),
      setItem: vi.fn()
    }

    expect(
      resolveRuntimeClientId({
        randomId: () => 'cli_test_001',
        storage
      })
    ).toBe('cli_test_001')

    expect(storage.setItem).toHaveBeenCalledWith(
      'tea_agent_runtime_client_id',
      'cli_test_001'
    )
  })

  it('creates stable idempotency keys and business event records', () => {
    const tsBucket = createEventTsBucket('2026-03-16T18:10:00Z')
    expect(tsBucket).toBe('2026-03-16T18:10')

    expect(
      createRuntimeEventIdempotencyKey({
        brandId: 'brand_001',
        eventName: 'quiz_submit',
        sessionId: 'session_001',
        tsBucket
      })
    ).toBe('brand_001:session_001:quiz_submit:2026-03-16T18:10')

    expect(
      createRuntimeBusinessEventRecord({
        brandId: 'brand_001',
        clientId: 'cli_001',
        eventName: 'ai_reply',
        now: '2026-03-16T18:10:00Z',
        openid: 'openid_001',
        page: '/result',
        properties: {
          fallback: false
        },
        runtimeModules: ['ai', 'quiz'],
        sessionId: 'session_001',
        userId: 'usr_001'
      })
    ).toEqual({
      brand_id: 'brand_001',
      client_id: 'cli_001',
      event: 'ai_reply',
      properties: {
        fallback: false,
        idempotencyKey: 'brand_001:session_001:ai_reply:2026-03-16T18:10',
        openid: 'openid_001',
        page: '/result',
        runtimeModules: ['ai', 'quiz'],
        sessionId: 'session_001',
        ts: '2026-03-16T18:10:00Z',
        userId: 'usr_001'
      },
      request_id:
        'req_event_ai_reply_brand_001_brand_001:session_001:ai_reply:2026-03-16T18:10',
      timestamp: '2026-03-16T18:10:00Z',
      user_id: 'usr_001'
    })
  })

  it('creates a stable page view event payload', () => {
    expect(
      createPageViewEventRecord({
        brandId: 'brand_001',
        clientId: 'cli_001',
        now: '2026-03-16T18:10:00Z',
        pageKey: 'brand-home',
        routePath: '/brand/brand_001',
        runtimeModules: ['hero', 'quiz'],
        userId: 'usr_1'
      })
    ).toEqual({
      brand_id: 'brand_001',
      client_id: 'cli_001',
      event: 'page_view',
      properties: {
        idempotencyKey: 'brand_001:anonymous-session:page_view:2026-03-16T18:10',
        openid: '',
        page: '/brand/brand_001',
        pageKey: 'brand-home',
        routePath: '/brand/brand_001',
        runtimeModules: ['hero', 'quiz'],
        sessionId: '',
        ts: '2026-03-16T18:10:00Z',
        userId: 'usr_1'
      },
      request_id:
        'req_event_page_view_brand_001_brand_001:anonymous-session:page_view:2026-03-16T18:10',
      timestamp: '2026-03-16T18:10:00Z',
      user_id: 'usr_1'
    })
  })

  it('queues and retries business events when collector fails', async () => {
    const storageState = new Map()
    const storage = {
      getItem: vi.fn((key) => storageState.get(key) ?? null),
      setItem: vi.fn((key, value) => {
        storageState.set(key, value)
      })
    }
    const requestCollectEvents = vi
      .fn()
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce({ accepted: 1 })

    const tracker = createRuntimePageEventTracker({
      getNow: () => '2026-03-16T18:11:00Z',
      requestCollectEvents,
      resolveClientId: () => 'cli_live_001',
      storage
    })

    await expect(
      tracker.trackBusinessEvent({
        brandId: 'brand_001',
        channel: 'quiz',
        eventName: 'quiz_submit',
        page: '/quiz'
      })
    ).resolves.toMatchObject({
      queued: 1,
      sent: 0
    })

    await expect(
      tracker.flushPendingEvents()
    ).resolves.toMatchObject({
      queued: 0,
      sent: 1
    })
  })

  it('uses an injected collector for page view events', async () => {
    const requestCollectEvents = vi.fn(async ({ records }) => ({
      accepted: records.length
    }))

    const tracker = createRuntimePageEventTracker({
      getNow: () => '2026-03-16T18:11:00Z',
      requestCollectEvents,
      resolveClientId: () => 'cli_live_001'
    })

    await expect(
      tracker.trackPageView({
        brandId: 'brand_001',
        pageKey: 'ai-page',
        routePath: '/brand/brand_001/ai',
        runtimeModules: ['hero', 'ai']
      })
    ).resolves.toMatchObject({
      queued: 0,
      sent: 1
    })
  })

  it('falls back to the local http route when no live collector exists', async () => {
    const localHandleHttpRequest = vi.fn(async () => ({
      data: {
        accepted: 1
      },
      success: true
    }))

    const handlers = createRuntimeEventRequestHandlers({
      env: {},
      localHandleHttpRequest
    })

    await expect(
      handlers.requestCollectEvents({
        records: [
          {
            brand_id: 'brand_001',
            event: 'page_view'
          }
        ]
      })
    ).resolves.toEqual({
      data: {
        accepted: 1
      },
      success: true
    })

    expect(localHandleHttpRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        requestId: 'req_consumer_event_batch_1',
        routeId: 'events.collect-batch'
      })
    )
  })
})
