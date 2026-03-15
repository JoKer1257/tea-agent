import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandConfigPreviewDemoPage from '../BrandConfigPreviewDemoPage.vue'

describe('brand config preview demo page', () => {
  it('renders the connected preview experience with mock flow data', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    expect(wrapper.text()).toContain('正在载入示例数据')

    await flushPromises()

    expect(wrapper.text()).toContain('品牌预览 Demo')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('classic-landing')
    expect(wrapper.text()).toContain('3 个模块')
    expect(wrapper.text()).toContain('2 个主题变量')
    expect(wrapper.text()).toContain('/admin/preview/runtime-config')
  })

  it('switches between brand fixtures from the demo selector', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    expect(wrapper.get('.preview-page__brand').text()).toBe('山雾茶社')

    await wrapper.get('[data-testid="brand-preview-fixture-select"]').setValue('tidal-tea')
    await flushPromises()

    expect(wrapper.get('.preview-page__brand').text()).toBe('潮汐茶铺')
    expect(wrapper.text()).toContain('coastal-story')
    expect(wrapper.text()).toContain('brand_002')
  })

  it('renders a stable error state when mock api mode is switched to failure', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-response-mode-select"]').setValue('failure')
    await flushPromises()

    expect(wrapper.text()).toContain('模拟接口异常')
    expect(wrapper.text()).toContain('preview_fetch_failed')
    expect(wrapper.find('.preview-page').exists()).toBe(false)
  })
})
