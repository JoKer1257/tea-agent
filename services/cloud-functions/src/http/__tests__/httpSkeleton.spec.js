import { describe, expect, it } from 'vitest'

import {
  HTTP_ROUTE_IDS,
  createCollectBatchRequest,
  createCollectRequest,
  createRuntimeConfigRequest
} from '../index.js'

describe('cloud functions http skeleton', () => {
  it('declares the phase 0 route ids', () => {
    expect(HTTP_ROUTE_IDS).toEqual([
      'health.check',
      'auth.token.introspect',
      'auth.wechat.login',
      'runtime-config.get',
      'events.collect',
      'events.collect-batch'
    ])
  })

  it('builds stable request payload shapes for runtime config and events', () => {
    expect(
      createRuntimeConfigRequest({
        brandId: 'brand_001',
        preview: true,
        version: 5
      })
    ).toEqual({
      params: { brandId: 'brand_001' },
      query: { preview: true, version: 5 },
      routeId: 'runtime-config.get'
    })

    expect(
      createCollectRequest({
        brandId: 'brand_001',
        event: 'page_view'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        event: 'page_view'
      },
      routeId: 'events.collect'
    })

    expect(
      createCollectBatchRequest({
        events: [{ brand_id: 'brand_001', event: 'page_view' }]
      })
    ).toEqual({
      body: {
        events: [{ brand_id: 'brand_001', event: 'page_view' }]
      },
      routeId: 'events.collect-batch'
    })
  })
})
