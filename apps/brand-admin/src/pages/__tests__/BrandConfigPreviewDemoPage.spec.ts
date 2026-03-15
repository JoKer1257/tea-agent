import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandConfigPreviewDemoPage from '../BrandConfigPreviewDemoPage.vue'

describe('brand config preview demo page', () => {
  it('renders the connected preview experience with mock flow data', () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    expect(wrapper.text()).toContain('品牌预览 Demo')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('classic-landing')
    expect(wrapper.text()).toContain('3 个模块')
    expect(wrapper.text()).toContain('2 个主题变量')
  })

  it('switches between brand fixtures from the demo selector', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    expect(wrapper.get('.preview-page__brand').text()).toBe('山雾茶社')

    await wrapper.get('[data-testid="brand-preview-fixture-select"]').setValue('tidal-tea')

    expect(wrapper.get('.preview-page__brand').text()).toBe('潮汐茶铺')
    expect(wrapper.text()).toContain('coastal-story')
  })
})
