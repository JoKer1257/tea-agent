import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import SuperBrandDrilldownPage from '../SuperBrandDrilldownPage.vue'

vi.mock('vue-router', () => ({
  useRoute: () => ({
    params: {
      brandId: 'brand_001'
    }
  })
}))

describe('super brand drilldown page', () => {
  it('renders brand overview, template grants, and activity items', async () => {
    const wrapper = mount(SuperBrandDrilldownPage)

    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(wrapper.get('[data-testid="super-brand-drilldown-card-draft"]').text()).toBe('7')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('经典品牌主页')
    expect(wrapper.text()).toContain('运行时配置已发布')
  })
})
