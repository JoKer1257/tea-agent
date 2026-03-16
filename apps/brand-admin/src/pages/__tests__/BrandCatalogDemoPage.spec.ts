import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandCatalogDemoPage from '../BrandCatalogDemoPage.vue'

describe('brand catalog demo page', () => {
  it('renders the available brands from the brand list contract', async () => {
    const wrapper = mount(BrandCatalogDemoPage)

    await flushPromises()

    expect(wrapper.text()).toContain('品牌列表骨架')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('潮汐茶铺')
    expect(wrapper.text()).toContain('最新草稿 v7')
    expect(wrapper.text()).toContain('最新发布 v5')
    expect(wrapper.text()).toContain('最新草稿 v3')
    expect(wrapper.text()).toContain('最新发布 v2')
  })
})
