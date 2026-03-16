import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandTemplateGrantsDemoPage from '../BrandTemplateGrantsDemoPage.vue'

describe('brand template grants demo page', () => {
  it('renders granted templates for the selected brand', async () => {
    const wrapper = mount(BrandTemplateGrantsDemoPage)

    await flushPromises()

    expect(wrapper.text()).toContain('模板授权骨架')
    expect(wrapper.text()).toContain('经典品牌主页')
    expect(wrapper.text()).toContain('山野故事模板')
    expect(wrapper.text()).toContain('快闪促销模板')
    expect(wrapper.text()).toContain('revoked')
  })

  it('updates a revoked template to active from the page actions', async () => {
    const wrapper = mount(BrandTemplateGrantsDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="template-grant-toggle-flash-sale"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('模板授权已更新')
    expect(wrapper.text()).toContain('flash-sale')
    expect(wrapper.text()).toContain('active')
  })

  it('shows a publish impact summary for revoked template grants', async () => {
    const wrapper = mount(BrandTemplateGrantsDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="template-grant-toggle-flash-sale"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('发布影响提示')
    expect(wrapper.text()).toContain('后续使用这些模板发布会被拦截')
    expect(wrapper.text()).toContain('模板授权已更新 · flash-sale -> revoked')
    expect(wrapper.text()).toContain('快闪促销模板')
  })
})
