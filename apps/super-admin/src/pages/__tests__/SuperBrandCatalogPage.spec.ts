import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import SuperBrandCatalogPage from '../SuperBrandCatalogPage.vue'

vi.mock('vue-router', () => ({
  useRoute: () => ({
    params: {}
  })
}))

describe('super brand catalog page', () => {
  it('renders summary cards and live-capable brand rows', async () => {
    const wrapper = mount(SuperBrandCatalogPage)

    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(wrapper.get('[data-testid="super-brand-card-total"]').text()).toBe('2')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('潮汐茶铺')
  })
})
