import { describe, expect, it } from 'vitest'

import { resolveMockUserIdFromIdentity } from '../authUserMergeMock.js'

describe('auth user merge mock', () => {
  it('resolves by unionid first, then openid, then falls back to generated user ids', () => {
    const identityStore = {
      openids: {
        openid_1: 'usr_openid'
      },
      unionids: {
        union_1: 'usr_union'
      }
    }

    expect(
      resolveMockUserIdFromIdentity({
        identityStore,
        openid: 'openid_1',
        unionid: 'union_1'
      })
    ).toEqual({
      matchedBy: 'unionid',
      userId: 'usr_union'
    })

    expect(
      resolveMockUserIdFromIdentity({
        identityStore,
        openid: 'openid_1'
      })
    ).toEqual({
      matchedBy: 'openid',
      userId: 'usr_openid'
    })

    expect(
      resolveMockUserIdFromIdentity({
        identityStore,
        openid: 'openid_new'
      })
    ).toEqual({
      matchedBy: 'generated',
      userId: 'usr_openid_new'
    })
  })
})
