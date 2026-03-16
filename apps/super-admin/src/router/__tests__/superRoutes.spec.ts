import { describe, expect, it } from 'vitest'

import {
  canEnterSuperAdminRoute,
  createSuperBrandDrilldownPath,
  superRoutes
} from '../superRoutes'

describe('super admin route shell', () => {
  it('declares the expected super routes', () => {
    const paths = superRoutes.map((route) => route.path)

    expect(paths).toEqual(
      expect.arrayContaining([
        '/super',
        '/super/platform',
        '/super/platform/brands',
        '/super/brands',
        '/super/brands/:brandId'
      ])
    )
  })

  it('only allows super admins into super routes', () => {
    expect(canEnterSuperAdminRoute({ actorType: 'super_admin' })).toEqual({ allowed: true })
    expect(canEnterSuperAdminRoute({ actorType: 'brand_member' })).toEqual({
      allowed: false,
      redirectTo: '/admin'
    })
  })

  it('creates a stable brand drilldown path', () => {
    expect(createSuperBrandDrilldownPath('brand_001')).toBe('/super/brands/brand_001')
  })
})
