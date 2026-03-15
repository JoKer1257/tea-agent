import { describe, expect, it } from 'vitest'

import {
  AUTH_ROUTE_PREFIXES,
  canAccessPath,
  createSessionTokenPayload,
  getDefaultRedirectForActor
} from '../routeAccess.js'

describe('auth guard flow', () => {
  it('maps actor types to the expected route prefixes', () => {
    expect(AUTH_ROUTE_PREFIXES.consumer).toEqual([
      '/runtime',
      '/ai',
      '/quiz',
      '/lottery',
      '/events'
    ])
    expect(AUTH_ROUTE_PREFIXES.brand_member).toContain('/admin')
    expect(AUTH_ROUTE_PREFIXES.super_admin).toContain('/super')
  })

  it('creates normalized session token payloads', () => {
    expect(
      createSessionTokenPayload({
        actorType: 'brand_member',
        brandId: 'brand_001',
        role: 'brand_admin',
        subject: 'member_001'
      })
    ).toEqual({
      actor_type: 'brand_member',
      brand_id: 'brand_001',
      role: 'brand_admin',
      sub: 'member_001'
    })
  })

  it('allows and rejects paths according to actor scope', () => {
    expect(
      canAccessPath({
        actorType: 'consumer',
        path: '/events/collect'
      })
    ).toEqual({ allowed: true })

    expect(
      canAccessPath({
        actorType: 'consumer',
        path: '/admin/brands'
      })
    ).toEqual({
      allowed: false,
      redirectTo: '/home'
    })

    expect(
      canAccessPath({
        actorType: 'brand_member',
        path: '/admin/brands/brand_001',
        tokenBrandId: 'brand_001',
        routeBrandId: 'brand_001'
      })
    ).toEqual({ allowed: true })

    expect(
      canAccessPath({
        actorType: 'brand_member',
        path: '/admin/brands/brand_002',
        tokenBrandId: 'brand_001',
        routeBrandId: 'brand_002'
      })
    ).toEqual({
      allowed: false,
      redirectTo: '/admin'
    })

    expect(
      canAccessPath({
        actorType: 'super_admin',
        path: '/super/brands/brand_001'
      })
    ).toEqual({ allowed: true })
  })

  it('provides a stable default redirect per actor type', () => {
    expect(getDefaultRedirectForActor('consumer')).toBe('/home')
    expect(getDefaultRedirectForActor('brand_member')).toBe('/admin')
    expect(getDefaultRedirectForActor('super_admin')).toBe('/super')
  })
})
