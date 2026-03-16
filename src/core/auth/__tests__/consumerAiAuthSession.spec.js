import { beforeEach, describe, expect, it } from 'vitest'

import { ensureConsumerAiRequestContext } from '../consumerAiAuthSession'

describe('consumer ai auth session', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('creates a shared authenticated AI request context from the active consumer session', () => {
    localStorage.setItem(
      'tea_consumer_auth:brand_001',
      JSON.stringify({
        actorType: 'consumer',
        brandId: 'brand_001',
        openid: 'wx_openid_brand_001_demo',
        token: 'jwt_demo',
        userId: 'usr_brand_001'
      })
    )
    localStorage.setItem(
      'tea_consumer_session:brand_001',
      JSON.stringify({
        actorType: 'consumer',
        brandId: 'brand_001',
        openid: 'wx_openid_brand_001_demo',
        subject: 'usr_brand_001',
        userId: 'usr_brand_001'
      })
    )

    expect(
      ensureConsumerAiRequestContext({
        brandId: 'brand_001',
        channel: 'quiz'
      })
    ).toEqual({
      actorType: 'consumer',
      headers: {
        Authorization: 'Bearer jwt_demo'
      },
      openid: 'wx_openid_brand_001_demo',
      sessionId: 'ai_session_brand_001_quiz_usr_brand_001',
      userId: 'usr_brand_001'
    })
  })
})
