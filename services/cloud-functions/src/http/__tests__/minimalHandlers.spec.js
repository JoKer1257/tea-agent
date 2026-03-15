import { describe, expect, it } from 'vitest'

import { createHttpRouteRegistry } from '../routeRegistry.js'

describe('http minimal handlers', () => {
  it('provides a health check handler', () => {
    const registry = createHttpRouteRegistry()

    expect(
      registry['health.check']({
        requestId: 'req_health_1'
      })
    ).toEqual({
      ok: true,
      requestId: 'req_health_1',
      status: 'ok'
    })
  })

  it('provides an auth wechat login handler shell', () => {
    const registry = createHttpRouteRegistry()

    expect(
      registry['auth.wechat.login']({
        body: {
          brand_id: 'brand_001',
          code: 'wx_code_123'
        },
        exchangedIdentity: {
          openid: 'openid_1',
          unionid: 'union_1'
        },
        identityStore: {
          unionids: {
            union_1: 'usr_union_1'
          }
        },
        issuedToken: 'jwt_consumer_token'
      })
    ).toEqual({
      actor_type: 'consumer',
      brand_id: 'brand_001',
      expires_in: 604800,
      token: 'jwt_consumer_token',
      user_id: 'usr_union_1'
    })
  })
})
