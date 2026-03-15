import { describe, expect, it } from 'vitest'

import { createWeChatAuthFlowResult } from '../authWechatFlow.js'

describe('auth wechat flow', () => {
  it('connects request validation, user identity, and response building into one flow', () => {
    expect(
      createWeChatAuthFlowResult({
        brandId: 'brand_001',
        code: 'wx_code_123',
        exchangedIdentity: {
          openid: 'openid_1',
          unionid: 'union_1'
        },
        issuedToken: 'jwt_consumer_token',
        userId: 'usr_1'
      })
    ).toEqual({
      actor_type: 'consumer',
      brand_id: 'brand_001',
      expires_in: 604800,
      token: 'jwt_consumer_token',
      user_id: 'usr_1'
    })
  })

  it('returns a validation error when the code is missing', () => {
    expect(
      createWeChatAuthFlowResult({
        brandId: 'brand_001',
        code: '',
        exchangedIdentity: {
          openid: 'openid_1'
        },
        issuedToken: 'jwt_consumer_token',
        userId: 'usr_1'
      })
    ).toEqual({
      error: 'missing_code',
      status: 400
    })
  })

  it('can derive a mock merged user id from exchanged identity input', () => {
    expect(
      createWeChatAuthFlowResult({
        brandId: 'brand_001',
        code: 'wx_code_123',
        exchangedIdentity: {
          openid: 'openid_new',
          unionid: 'union_1'
        },
        identityStore: {
          openids: {},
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
