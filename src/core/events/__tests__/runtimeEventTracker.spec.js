import { describe, expect, it, vi } from 'vitest'

import {
  createConsumerEventsCloudBaseEnv,
  createPageViewEventRecord,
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
        pageKey: 'brand-home',
        routePath: '/brand/brand_001',
        runtimeModules: ['hero', 'quiz']
      },
      request_id: 'req_page_view_brand_001_brand-home_2026-03-16T18:10:00Z',
      timestamp: '2026-03-16T18:10:00Z',
      user_id: 'usr_1'
    })
  })

  it('uses an injected collector when available', async () => {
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
    ).resolves.toEqual({
      record: {
        brand_id: 'brand_001',
        client_id: 'cli_live_001',
        event: 'page_view',
        properties: {
          pageKey: 'ai-page',
          routePath: '/brand/brand_001/ai',
          runtimeModules: ['hero', 'ai']
        },
        request_id: 'req_page_view_brand_001_ai-page_2026-03-16T18:11:00Z',
        timestamp: '2026-03-16T18:11:00Z'
      },
      response: {
        accepted: 1
      }
    })
  })

  it('skips tracking when brand context is missing', async () => {
    const tracker = createRuntimePageEventTracker({
      requestCollectEvents: vi.fn()
    })

    await expect(
      tracker.trackPageView({
        brandId: '',
        pageKey: 'quiz'
      })
    ).resolves.toEqual({
      skipped: true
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
