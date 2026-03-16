import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandDashboardDemoPage from '../BrandDashboardDemoPage.vue'

describe('brand dashboard demo page', () => {
  it('renders KPI cards for the selected brand', async () => {
    const wrapper = mount(BrandDashboardDemoPage)

    await flushPromises()

    expect(wrapper.text()).toContain('品牌数据看板 Demo')
    expect(wrapper.text()).toContain('当前累计原始事件 6 条')
    expect(wrapper.text()).toContain('PV 趋势')
    expect(wrapper.text()).toContain('AI 调用趋势')
    expect(wrapper.text()).toContain('最近活跃时段')
    expect(wrapper.text()).toContain('聚合执行状态')
    expect(wrapper.get('[data-testid="brand-dashboard-card-pv"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="brand-dashboard-card-uv"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="brand-dashboard-card-scan"]').text()).toBe('1')
    expect(wrapper.get('[data-testid="brand-dashboard-card-ai"]').text()).toBe('1')
    expect(wrapper.get('[data-testid="brand-dashboard-period-day"]').text()).toContain('今日')
    expect(wrapper.get('[data-testid="brand-dashboard-period-7d"]').text()).toContain('近 7 日')
  })
})
