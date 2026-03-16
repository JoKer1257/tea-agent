import { beforeEach, describe, expect, it } from 'vitest'

import {
  clearConsumerWechatAuthSession,
  createConsumerWechatAuthHeaders,
  loginConsumerWithWechatCode,
  readConsumerWechatAuthSession
} from '../consumerWechatAuth'

describe('consumer wechat auth', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('persists a live-capable consumer auth session and bridge session', async () => {
    await expect(
      loginConsumerWithWechatCode({
        brandId: 'brand_001',
        code: 'wx_code_demo',
        requestLogin: async () => ({
          actor_type: 'consumer',
          brand_id: 'brand_001',
          expires_in: 604800,
          token: 'jwt_demo',
          user_id: 'usr_brand_001'
        })
      })
    ).resolves.toEqual({
      actorType: 'consumer',
      brandId: 'brand_001',
      expiresIn: 604800,
      openid: 'wx_openid_brand_001_wx_code_demo',
      token: 'jwt_demo',
      userId: 'usr_brand_001'
    })

    expect(readConsumerWechatAuthSession()).toEqual({
      actorType: 'consumer',
      brandId: 'brand_001',
      expiresIn: 604800,
      openid: 'wx_openid_brand_001_wx_code_demo',
      token: 'jwt_demo',
      userId: 'usr_brand_001'
    })
    expect(JSON.parse(localStorage.getItem('tea_consumer_session:brand_001'))).toEqual({
      actorType: 'consumer',
      brandId: 'brand_001',
      openid: 'wx_openid_brand_001_wx_code_demo',
      subject: 'usr_brand_001',
      userId: 'usr_brand_001'
    })
  })

  it('creates auth headers from the active consumer session and clears them on logout', async () => {
    await loginConsumerWithWechatCode({
      brandId: 'brand_002',
      code: 'wx_code_002',
      requestLogin: async () => ({
        actor_type: 'consumer',
        brand_id: 'brand_002',
        expires_in: 604800,
        token: 'jwt_brand_002',
        user_id: 'usr_brand_002'
      })
    })

    expect(createConsumerWechatAuthHeaders()).toEqual({
      Authorization: 'Bearer jwt_brand_002'
    })

    clearConsumerWechatAuthSession({
      brandId: 'brand_002'
    })

    expect(createConsumerWechatAuthHeaders()).toEqual({})
  })
})
