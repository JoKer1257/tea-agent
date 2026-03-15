import { describe, expect, it } from 'vitest'

import {
  createConsumerSessionEnvelope,
  createWeChatCodeExchangeInput,
  createWeChatUserIdentity
} from '../authWechatService.js'

describe('auth wechat service skeleton', () => {
  it('builds a stable code exchange input for the wechat provider', () => {
    expect(
      createWeChatCodeExchangeInput({
        brandId: 'brand_001',
        code: 'wx_code_123'
      })
    ).toEqual({
      brandId: 'brand_001',
      code: 'wx_code_123',
      provider: 'wechat-miniprogram'
    })
  })

  it('normalizes wechat identity fields before user merge', () => {
    expect(
      createWeChatUserIdentity({
        brandId: 'brand_001',
        openid: 'openid_1',
        unionid: 'union_1'
      })
    ).toEqual({
      brandId: 'brand_001',
      openid: 'openid_1',
      unionid: 'union_1'
    })
  })

  it('builds a consumer session envelope from merged user identity', () => {
    expect(
      createConsumerSessionEnvelope({
        brandId: 'brand_001',
        openid: 'openid_1',
        unionid: 'union_1',
        userId: 'usr_1'
      })
    ).toEqual({
      expiresIn: 604800,
      tokenPayload: {
        actor_type: 'consumer',
        brand_id: 'brand_001',
        openid: 'openid_1',
        sub: 'usr_1',
        unionid: 'union_1'
      }
    })
  })
})
