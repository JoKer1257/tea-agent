import { describe, expect, it } from 'vitest'

import { adminRoutes } from '../adminRoutes'

describe('brand admin demo route', () => {
  it('registers the preview demo page route', () => {
    const demoRoute = adminRoutes.find((route) => route.name === 'admin-brand-preview-demo')

    expect(demoRoute).toMatchObject({
      path: '/admin/brand/preview-demo'
    })
  })
})
