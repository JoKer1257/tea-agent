import { describe, expect, it } from 'vitest'

import {
  HTTP_ROUTE_IDS,
  createWeChatAuthRequest,
  handleHttpRequest
} from '../index.js'

describe('http index entry', () => {
  it('extends the route list with auth wechat login and request builders', () => {
    expect(HTTP_ROUTE_IDS).toContain('auth.wechat.login')

    expect(
      createWeChatAuthRequest({
        brandId: 'brand_001',
        code: 'wx_code_123'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        code: 'wx_code_123'
      },
      routeId: 'auth.wechat.login'
    })
  })

  it('dispatches requests through the default http entry', () => {
    expect(
      handleHttpRequest({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        routeId: 'events.collect',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      data: {
        accepted: 1,
        requestId: 'req_1',
        status: 'accepted'
      },
      meta: {
        actorType: 'consumer',
        requestIdSource: 'provided',
        telemetry: {
          outcome: 'success'
        }
      },
      requestId: 'req_1',
      routeId: 'events.collect',
      success: true,
      trace: {
        handler: 'events.collect',
        requestId: 'req_1',
        routeId: 'events.collect'
      }
    })
  })
})
