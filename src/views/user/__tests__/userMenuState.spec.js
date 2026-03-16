import { describe, expect, it } from 'vitest'

import { createUserMenuItems } from '../userMenuState'

describe('user menu state', () => {
  const menuItems = [
    { path: '/coupons', requiresModule: 'gift', title: '我的票券' },
    { path: '#', title: '私属订单' }
  ]

  it('keeps all entries visible when there is no runtime context yet', () => {
    expect(createUserMenuItems({ menuItems, runtimeModules: [] })).toEqual(menuItems)
  })

  it('hides gift-dependent entries when the gift module is unavailable', () => {
    expect(createUserMenuItems({ menuItems, runtimeModules: ['hero', 'quiz'] })).toEqual([
      { path: '#', title: '私属订单' }
    ])
  })

  it('keeps gift-dependent entries when the gift module is enabled', () => {
    expect(
      createUserMenuItems({
        menuItems,
        runtimeModules: ['hero', 'gift']
      })
    ).toEqual(menuItems)
  })
})
