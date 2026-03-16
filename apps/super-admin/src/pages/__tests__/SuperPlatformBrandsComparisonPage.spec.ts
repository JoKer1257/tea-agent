import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SuperPlatformBrandsComparisonPage from '../SuperPlatformBrandsComparisonPage.vue'

describe('super platform brands comparison page', () => {
  it('renders platform brand comparison rows', async () => {
    const wrapper = mount(SuperPlatformBrandsComparisonPage)

    await flushPromises()

    expect(wrapper.text()).toContain('品牌横向对比')
    expect(wrapper.text()).toContain('brand_001')
    expect(wrapper.text()).toContain('总事件 6')
    expect(wrapper.text()).toContain('最近聚合状态')
  })
})
