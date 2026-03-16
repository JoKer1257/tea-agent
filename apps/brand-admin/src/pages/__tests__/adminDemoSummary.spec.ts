import { describe, expect, it } from 'vitest'

import { createAdminDemoSummary, createBrandAdminDemoLinks } from '../adminDemoSummary'

describe('admin demo summary helper', () => {
  it('derives stable counts from the brand admin demo links', () => {
    const links = createBrandAdminDemoLinks()

    expect(createAdminDemoSummary(links)).toEqual({
      demoCount: 4,
      placeholderCount: 0,
      totalCount: 4
    })
  })
})
