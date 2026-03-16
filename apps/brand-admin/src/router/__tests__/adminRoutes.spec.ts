import { describe, expect, it } from 'vitest'

import {
  adminRoutes,
  canEnterBrandAdminRoute,
  createBrandAdminCatalogPath,
  createBrandAdminHomePath
} from '../adminRoutes'

describe('brand admin route shell', () => {
  it('declares the expected base routes', () => {
    const paths = adminRoutes.map((route) => route.path)

    expect(paths).toEqual(
      expect.arrayContaining([
        '/admin',
        '/admin/brands',
        '/admin/brand/dashboard',
        '/admin/brand/config',
        '/admin/brand/templates',
        '/admin/brand/preview'
      ])
    )
  })

  it('creates a stable brand catalog path', () => {
    expect(createBrandAdminCatalogPath()).toBe('/admin/brands')
  })

  it('gates brand admin access by actor type and brand scope', () => {
    expect(
      canEnterBrandAdminRoute({
        actorType: 'brand_member',
        routeBrandId: 'brand_001',
        tokenBrandId: 'brand_001'
      })
    ).toEqual({ allowed: true })

    expect(
      canEnterBrandAdminRoute({
        actorType: 'consumer',
        routeBrandId: 'brand_001',
        tokenBrandId: 'brand_001'
      })
    ).toEqual({
      allowed: false,
      redirectTo: '/home'
    })
  })

  it('creates a stable brand admin home path', () => {
    expect(createBrandAdminHomePath('brand_001')).toBe('/admin/brands/brand_001')
  })
})
