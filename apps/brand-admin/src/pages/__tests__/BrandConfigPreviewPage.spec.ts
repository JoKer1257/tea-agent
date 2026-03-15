import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandConfigPreviewPage from '../BrandConfigPreviewPage.vue'

describe('brand admin preview page', () => {
  it('renders the runtime preview summary and active modules', () => {
    const wrapper = mount(BrandConfigPreviewPage, {
      props: {
        preview: {
          draftVersion: 7,
          modules: ['hero', 'product-grid', 'coupon-strip'],
          templateId: 'classic-landing'
        }
      }
    })

    expect(wrapper.text()).toContain('运行时预览')
    expect(wrapper.text()).toContain('classic-landing')
    expect(wrapper.text()).toContain('草稿版本 7')
    expect(wrapper.text()).toContain('hero')
    expect(wrapper.text()).toContain('product-grid')
    expect(wrapper.text()).toContain('coupon-strip')
  })
})
