import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import SuperPlatformDashboardPage from '../SuperPlatformDashboardPage.vue'

describe('super platform dashboard page', () => {
  it('renders platform overview cards and top brands', async () => {
    const wrapper = mount(SuperPlatformDashboardPage)

    await flushPromises()

    expect(wrapper.text()).toContain('平台汇总看板')
    expect(wrapper.get('[data-testid="super-platform-card-brands"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="super-platform-card-events"]').text()).toBe('7')
    expect(wrapper.text()).toContain('brand_001')
    expect(wrapper.text()).toContain('头部品牌活跃度')
    expect(wrapper.text()).toContain('聚合调度状态')
    expect(wrapper.get('[data-testid="super-platform-brands-link"]').attributes('href')).toBe('/super/platform/brands')
  })
})
