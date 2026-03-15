import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandConfigPreviewPage from '../BrandConfigPreviewPage.vue'

describe('brand admin preview page', () => {
  it('renders the runtime preview summary and active modules', () => {
    const wrapper = mount(BrandConfigPreviewPage, {
      props: {
        preview: {
          brandName: '山雾茶社',
          draftVersion: 7,
          moduleCountLabel: '3 个模块',
          modules: ['hero', 'product-grid', 'coupon-strip'],
          slogan: '春山新芽，慢火出香',
          templateId: 'classic-landing',
          themeTokenCount: 2
        }
      }
    })

    expect(wrapper.text()).toContain('运行时预览')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('classic-landing')
    expect(wrapper.text()).toContain('草稿版本 7')
    expect(wrapper.text()).toContain('3 个模块')
    expect(wrapper.text()).toContain('春山新芽，慢火出香')
    expect(wrapper.text()).toContain('2 个主题变量')
    expect(wrapper.text()).toContain('hero')
    expect(wrapper.text()).toContain('product-grid')
    expect(wrapper.text()).toContain('coupon-strip')
  })
})
