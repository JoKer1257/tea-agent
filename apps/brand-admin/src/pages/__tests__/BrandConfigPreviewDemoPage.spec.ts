import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandConfigPreviewDemoPage from '../BrandConfigPreviewDemoPage.vue'

describe('brand config preview demo page', () => {
  it('renders the connected preview experience with service contract data', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    expect(wrapper.text()).toContain('正在载入示例数据')

    await flushPromises()

    expect(wrapper.text()).toContain('品牌预览 Demo')
    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('classic-landing')
    expect(wrapper.text()).toContain('3 个模块')
    expect(wrapper.text()).toContain('2 个主题变量')
    expect(wrapper.text()).toContain('/admin/preview/runtime-config')
    expect(wrapper.text()).toContain('耗时 18ms')
    expect(wrapper.text()).toContain('runtime-config.get')
    expect(wrapper.text()).toContain('req_preview_brand_001')
    expect(wrapper.text()).toContain('数据提供者')
    expect(wrapper.text()).toContain('runtime-config.get')
    expect(wrapper.text()).toContain('草稿预览')
    expect(wrapper.get('[data-testid="brand-preview-version-select"]').element.value).toBe('7')
  })

  it('switches to fixture data mode and shows the seeded brand preview', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-data-source-select"]').setValue('fixture')
    await flushPromises()

    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('classic-landing')
    expect(wrapper.text()).toContain('fixture-seed')
    expect(wrapper.text()).toContain('requestId=fixture_brand_001_7')
    expect(wrapper.text()).toContain('本地示例数据')
  })

  it('switches runtime source mode and reflects published provider metadata', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-runtime-source-select"]').setValue('published')
    await flushPromises()

    expect(wrapper.text()).toContain('已发布配置')
    expect(wrapper.text()).toContain('published')
    expect(wrapper.text()).toContain('cloudbase-adapter-skeleton')
    expect(wrapper.get('[data-testid="brand-preview-version-select"]').element.value).toBe('5')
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
    expect(wrapper.get('[data-testid="brand-preview-version-select"]').element.value).toBe('3')
  })

  it('renders a stable error state when mock api mode is switched to failure', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-response-mode-select"]').setValue('failure')
    await flushPromises()

    expect(wrapper.text()).toContain('模拟接口异常')
    expect(wrapper.text()).toContain('preview_fetch_failed')
    expect(wrapper.text()).toContain('切回成功后可重试示例请求')
    expect(wrapper.get('[data-testid="brand-preview-retry-button"]').text()).toBe('重试示例请求')
    expect(wrapper.find('.preview-page').exists()).toBe(false)
  })

  it('retries the preview request after switching back to success mode', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-response-mode-select"]').setValue('failure')
    await flushPromises()

    await wrapper.get('[data-testid="brand-preview-response-mode-select"]').setValue('success')
    await wrapper.get('[data-testid="brand-preview-retry-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('山雾茶社')
    expect(wrapper.text()).toContain('耗时 18ms')
    expect(wrapper.find('.preview-page').exists()).toBe(true)
  })

  it('renders a forbidden state when mock api mode is switched to forbidden', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-response-mode-select"]').setValue('forbidden')
    await flushPromises()

    expect(wrapper.text()).toContain('当前账号没有预览该品牌配置的权限')
    expect(wrapper.text()).toContain('preview_forbidden')
    expect(wrapper.text()).toContain('请切换品牌身份或联系管理员开通预览权限')
    expect(wrapper.find('.preview-page').exists()).toBe(false)
  })

  it('renders a missing-config state for published runtime mode', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-runtime-source-select"]').setValue('published')
    await wrapper.get('[data-testid="brand-preview-response-mode-select"]').setValue('missing')
    await flushPromises()

    expect(wrapper.text()).toContain('未找到该品牌的已发布运行时配置')
    expect(wrapper.text()).toContain('runtime_config_not_found')
    expect(wrapper.text()).toContain('请先发布该品牌的运行时配置后再查看发布态预览')
    expect(wrapper.find('.preview-page').exists()).toBe(false)
  })

  it('switches actor mode and gets a forbidden state from the runtime service', async () => {
    const wrapper = mount(BrandConfigPreviewDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-preview-actor-select"]').setValue('consumer')
    await flushPromises()

    expect(wrapper.text()).toContain('当前账号没有预览该品牌配置的权限')
    expect(wrapper.text()).toContain('preview_forbidden')
    expect(wrapper.find('.preview-page').exists()).toBe(false)
  })
})
