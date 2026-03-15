import { describe, expect, it } from 'vitest'

import { adminRoutes } from '../adminRoutes'

describe('brand admin home route', () => {
  it('registers a dedicated demo home page at /admin', () => {
    const adminHomeRoute = adminRoutes.find((route) => route.name === 'admin-home')

    expect(adminHomeRoute).toMatchObject({
      path: '/admin'
    })

    expect(adminHomeRoute?.component?.name).toBe('BrandAdminDemoHomePage')
  })
})
