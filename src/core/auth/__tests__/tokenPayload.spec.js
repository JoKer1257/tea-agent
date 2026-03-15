import { describe, expect, it } from 'vitest'

import {
  createAuthContextFromTokenPayload,
  createBrandMemberTokenPayload,
  createConsumerTokenPayload,
  createSuperAdminTokenPayload,
  isTokenPayloadExpired
} from '../tokenPayload.js'

describe('auth token payload helpers', () => {
  it('creates normalized consumer, brand member, and super admin payloads', () => {
    expect(
      createConsumerTokenPayload({
        brandId: 'brand_001',
        openid: 'openid_1',
        subject: 'usr_1',
        unionid: 'union_1'
      })
    ).toEqual({
      actor_type: 'consumer',
      brand_id: 'brand_001',
      openid: 'openid_1',
      sub: 'usr_1',
      unionid: 'union_1'
    })

    expect(
      createBrandMemberTokenPayload({
        brandId: 'brand_001',
        email: 'admin@example.com',
        role: 'brand_admin',
        subject: 'member_1'
      })
    ).toEqual({
      actor_type: 'brand_member',
      brand_id: 'brand_001',
      email: 'admin@example.com',
      role: 'brand_admin',
      sub: 'member_1'
    })

    expect(
      createSuperAdminTokenPayload({
        mfaVerified: true,
        subject: 'super_1'
      })
    ).toEqual({
      actor_type: 'super_admin',
      mfa_verified: true,
      role: 'super_admin',
      sub: 'super_1'
    })
  })

  it('builds a stable auth context from token payload', () => {
    expect(
      createAuthContextFromTokenPayload({
        actor_type: 'brand_member',
        brand_id: 'brand_001',
        role: 'brand_admin',
        sub: 'member_1'
      })
    ).toEqual({
      actorType: 'brand_member',
      brandId: 'brand_001',
      role: 'brand_admin',
      subject: 'member_1'
    })
  })

  it('detects token expiry against unix timestamps', () => {
    expect(isTokenPayloadExpired({ exp: 200 }, 201)).toBe(true)
    expect(isTokenPayloadExpired({ exp: 200 }, 200)).toBe(false)
    expect(isTokenPayloadExpired({}, 200)).toBe(false)
  })
})
