import { describe, expect, it } from 'vitest'

import { loadAdminActivityLog } from '../adminActivityFlow'

describe('admin activity flow', () => {
  it('returns all activity items when no brand is specified', () => {
    const result = loadAdminActivityLog({
      createActivityLog: () => [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_002', title: '有草稿待发布' }
      ]
    })

    expect(result).toEqual({
      brandId: undefined,
      items: [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_002', title: '有草稿待发布' }
      ]
    })
  })

  it('filters activity items for a specific brand', () => {
    const result = loadAdminActivityLog({
      brandId: 'brand_001',
      createActivityLog: () => [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_002', title: '有草稿待发布' },
        { brandId: 'brand_001', title: '模板授权影响发布' }
      ]
    })

    expect(result).toEqual({
      brandId: 'brand_001',
      items: [
        { brandId: 'brand_001', title: '运行时配置已发布' },
        { brandId: 'brand_001', title: '模板授权影响发布' }
      ]
    })
  })
})
