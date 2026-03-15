import { describe, expect, it } from 'vitest'

import {
  buildWeChatAuthResponse,
  createWeChatAuthRequest,
  validateWeChatLoginCode
} from '../authWechat.js'

describe('auth wechat entry helpers', () => {
  it('builds a stable /auth/wechat request envelope', () => {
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

  it('validates mini program login codes', () => {
    expect(validateWeChatLoginCode('wx_code_123')).toEqual({ valid: true })
    expect(validateWeChatLoginCode('')).toEqual({
      reason: 'missing_code',
      valid: false
    })
  })

  it('builds the normalized auth response payload', () => {
    expect(
      buildWeChatAuthResponse({
        expiresIn: 604800,
        token: 'jwt_consumer_token',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      actor_type: 'consumer',
      brand_id: 'brand_001',
      expires_in: 604800,
      token: 'jwt_consumer_token',
      user_id: 'usr_1'
    })
  })
})
