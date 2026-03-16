import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandAdminDemoHomePage from '../BrandAdminDemoHomePage.vue'

describe('brand admin demo home page', () => {
  it('renders demo navigation links for phase 0 pages', () => {
    const wrapper = mount(BrandAdminDemoHomePage)

    expect(wrapper.text()).toContain('品牌后台 Demo 首页')
    expect(wrapper.text()).toContain('品牌看板骨架')
    expect(wrapper.text()).toContain('品牌预览 Demo')
    expect(wrapper.text()).toContain('品牌配置骨架')
    expect(wrapper.text()).toContain('品牌列表骨架')
    expect(wrapper.text()).toContain('模板授权骨架')
    expect(wrapper.get('[data-testid="brand-admin-demo-dashboard-link"]').attributes('href')).toBe(
      '#/admin/brand/dashboard'
    )
    expect(wrapper.get('[data-testid="brand-admin-demo-preview-link"]').attributes('href')).toBe(
      '#/admin/brand/preview-demo'
    )
    expect(wrapper.get('[data-testid="brand-admin-demo-config-link"]').attributes('href')).toBe(
      '#/admin/brand/config'
    )
    expect(wrapper.get('[data-testid="brand-admin-demo-brands-link"]').attributes('href')).toBe(
      '#/admin/brands'
    )
    expect(wrapper.get('[data-testid="brand-admin-demo-templates-link"]').attributes('href')).toBe(
      '#/admin/brand/templates'
    )
  })

  it('shows delivery badges for demo readiness and placeholders', () => {
    const wrapper = mount(BrandAdminDemoHomePage)

    expect(wrapper.get('[data-testid="brand-admin-demo-dashboard-badge"]').text()).toBe('可演示')
    expect(wrapper.get('[data-testid="brand-admin-demo-preview-badge"]').text()).toBe('可演示')
    expect(wrapper.get('[data-testid="brand-admin-demo-config-badge"]').text()).toBe('可演示')
    expect(wrapper.get('[data-testid="brand-admin-demo-brands-badge"]').text()).toBe('可演示')
    expect(wrapper.get('[data-testid="brand-admin-demo-templates-badge"]').text()).toBe('可演示')
    expect(wrapper.text()).toContain('Phase 4 看板指标骨架')
  })

  it('summarizes route readiness counts for the demo home', () => {
    const wrapper = mount(BrandAdminDemoHomePage)

    expect(wrapper.get('[data-testid="brand-admin-summary-demo-count"]').text()).toBe('5')
    expect(wrapper.get('[data-testid="brand-admin-summary-placeholder-count"]').text()).toBe('0')
    expect(wrapper.text()).toContain('当前共 5 个后台入口')
  })

  it('renders the summary line from the shared helper output', () => {
    const wrapper = mount(BrandAdminDemoHomePage)

    expect(wrapper.text()).toContain('当前共 5 个后台入口')
    expect(wrapper.text()).toContain('可演示')
    expect(wrapper.text()).not.toContain('占位 1')
  })

  it('renders release readiness stats for the current demo data', () => {
    const wrapper = mount(BrandAdminDemoHomePage)

    expect(wrapper.get('[data-testid="brand-admin-release-active-brands"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="brand-admin-release-published-brands"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="brand-admin-release-rollback-ready"]').text()).toBe('2')
    expect(wrapper.get('[data-testid="brand-admin-release-revoked-grants"]').text()).toBe('1')
  })

  it('renders recent admin release activity cards', () => {
    const wrapper = mount(BrandAdminDemoHomePage)

    expect(wrapper.text()).toContain('最近操作')
    expect(wrapper.text()).toContain('运行时配置已发布')
    expect(wrapper.text()).toContain('有草稿待发布')
    expect(wrapper.text()).toContain('模板授权影响发布')
    expect(wrapper.get('[data-testid="brand-admin-activity-published-brand_001"]').text()).toContain(
      '山雾茶社'
    )
  })
})
