import { describe, expect, it } from 'vitest'
import router from '../index.js'

describe('router baseline smoke', () => {
  it('registers the current public routes', () => {
    const paths = router.getRoutes().map((route) => route.path)

    expect(paths).toEqual(
      expect.arrayContaining(['/', '/home', '/ai', '/gift', '/profile'])
    )
  })

  it('has unique route names for current public routes', () => {
    const names = router
      .getRoutes()
      .map((route) => route.name)
      .filter(Boolean)

    expect(new Set(names).size).toBe(names.length)
  })

  it('covers the known in-app navigation targets', () => {
    const paths = router.getRoutes().map((route) => route.path)

    expect(paths).toEqual(
      expect.arrayContaining([
        '/tea/:id',
        '/gift/:id',
        '/tasting',
        '/collection',
        '/coupons',
        '/orders',
        '/addresses',
        '/settings',
        '/login'
      ])
    )
  })
})
