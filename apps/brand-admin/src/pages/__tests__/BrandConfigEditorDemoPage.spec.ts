import { flushPromises, mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import BrandConfigEditorDemoPage from '../BrandConfigEditorDemoPage.vue'

describe('brand config editor demo page', () => {
  it('renders current version state and allows saving a new draft', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()

    expect(wrapper.text()).toContain('品牌配置 CRUD 骨架')
    expect(wrapper.text()).toContain('最新草稿：v7')
    expect(wrapper.text()).toContain('最新发布：v5')

    await wrapper.get('[data-testid="brand-config-version-input"]').setValue('8')
    await wrapper.get('[data-testid="brand-config-save-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('已保存草稿 v8')
    expect(wrapper.text()).toContain('最新草稿：v8')
    expect(wrapper.get('[data-testid="brand-config-result-message"]').text()).toContain(
      'requestId=req_runtime-config.save-draft_brand_001_8'
    )
  })

  it('publishes the latest saved draft through the runtime-config contract', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-config-version-input"]').setValue('8')
    await wrapper.get('[data-testid="brand-config-save-button"]').trigger('click')
    await flushPromises()
    await wrapper.get('[data-testid="brand-config-publish-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('已发布版本 v8')
    expect(wrapper.text()).toContain('最新发布：v8')
  })

  it('loads a published historical version back into the editor form', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-config-history-mode-select"]').setValue('published')
    await wrapper.get('[data-testid="brand-config-history-version-select"]').setValue('5')
    await wrapper.get('[data-testid="brand-config-load-history-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.get('[data-testid="brand-config-version-input"]').element.value).toBe('5')
    expect(wrapper.get('[data-testid="brand-config-slogan-input"]').element.value).toContain(
      '松风入盏'
    )
  })

  it('rolls back the selected published version and refreshes latest published state', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-config-fixture-select"]').setValue('tidal-tea')
    await flushPromises()
    await wrapper.get('[data-testid="brand-config-rollback-version-select"]').setValue('2')
    await wrapper.get('[data-testid="brand-config-rollback-button"]').trigger('click')
    await flushPromises()

    expect(wrapper.text()).toContain('已回滚发布版本 v2')
    expect(wrapper.text()).toContain('最新发布：v4')
    expect(wrapper.get('[data-testid="brand-config-result-message"]').text()).toContain(
      'requestId=req_runtime-config.rollback_brand_002_2'
    )
  })

  it('tracks recent operations in a local audit timeline', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    expect(wrapper.get('[data-testid="brand-config-timeline-empty"]').text()).toContain(
      '还没有操作记录'
    )

    await wrapper.get('[data-testid="brand-config-load-history-button"]').trigger('click')
    await flushPromises()
    await wrapper.get('[data-testid="brand-config-rollback-button"]').trigger('click')
    await flushPromises()

    const firstTimelineItem = wrapper.get('[data-testid="brand-config-timeline-item-0"]').text()
    const secondTimelineItem = wrapper.get('[data-testid="brand-config-timeline-item-1"]').text()

    expect(firstTimelineItem).toContain('发布回滚')
    expect(firstTimelineItem).toContain('->')
    expect(firstTimelineItem).toContain('req_runtime-config.rollback')
    expect(secondTimelineItem).toContain('载入历史版本')
    expect(secondTimelineItem).toContain('发布版本 v')
    expect(secondTimelineItem).toContain('req_version_')
  })

  it('blocks save and publish when the selected template grant is revoked', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()

    expect(wrapper.get('[data-testid="brand-config-template-status-badge"]').text()).toContain(
      '已授权'
    )

    await wrapper.get('[data-testid="brand-config-template-input"]').setValue('flash-sale')
    await flushPromises()

    expect(wrapper.get('[data-testid="brand-config-template-status-badge"]').text()).toContain(
      '已吊销'
    )
    expect(
      wrapper.get('[data-testid="brand-config-template-status-description"]').text()
    ).toContain('发布前需要先恢复授权')
    expect(wrapper.get('[data-testid="brand-config-save-button"]').attributes('disabled')).toBe('')
    expect(wrapper.get('[data-testid="brand-config-publish-button"]').attributes('disabled')).toBe(
      ''
    )
  })

  it('shows platform activity items for the current brand', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()

    expect(wrapper.text()).toContain('平台最近记录')
    expect(wrapper.get('[data-testid="brand-admin-activity-published-brand_001"]').text()).toContain(
      '运行时配置已发布'
    )
    expect(wrapper.get('[data-testid="brand-admin-activity-draft-brand_001"]').text()).toContain(
      '有草稿待发布'
    )
  })

  it('recommends active alternative templates when the selected template is revoked', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-config-template-input"]').setValue('flash-sale')
    await flushPromises()

    expect(wrapper.get('[data-testid="brand-config-template-recommendation"]').text()).toContain(
      '可切换到'
    )
    expect(wrapper.get('[data-testid="brand-config-template-recommendation"]').text()).toContain(
      'classic-landing'
    )
  })

  it('applies the recommended active template and re-enables publishing actions', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-config-template-input"]').setValue('flash-sale')
    await flushPromises()
    const recommendationAction = wrapper.get(
      '[data-testid="brand-config-apply-template-recommendation"]'
    )
    const recommendedTemplateId = recommendationAction.text().replace('立即切换到 ', '').trim()
    await recommendationAction.trigger('click')
    await flushPromises()

    expect(wrapper.get('[data-testid="brand-config-template-input"]').element.value).toBe(
      recommendedTemplateId
    )
    expect(wrapper.get('[data-testid="brand-config-template-status-badge"]').text()).toContain(
      '已授权'
    )
    expect(wrapper.get('[data-testid="brand-config-save-button"]').attributes('disabled')).toBeUndefined()
    expect(wrapper.get('[data-testid="brand-config-publish-button"]').attributes('disabled')).toBeUndefined()
    expect(wrapper.get('[data-testid="brand-config-result-message"]').text()).toContain(
      '已切换到推荐模板'
    )
  })

  it('shows blocking preflight checklist items for incomplete or revoked configs', async () => {
    const wrapper = mount(BrandConfigEditorDemoPage)

    await flushPromises()
    await wrapper.get('[data-testid="brand-config-ai-name-input"]').setValue('')
    await wrapper.get('[data-testid="brand-config-ai-welcome-input"]').setValue('')
    await wrapper.get('[data-testid="brand-config-template-input"]').setValue('flash-sale')
    await flushPromises()

    expect(wrapper.get('[data-testid="brand-config-preflight-status"]').text()).toContain(
      '存在阻塞项'
    )
    expect(wrapper.get('[data-testid="brand-config-preflight-item-template-grant"]').text()).toContain(
      '未授权'
    )
    expect(wrapper.get('[data-testid="brand-config-preflight-item-ai-name"]').text()).toContain(
      '待完善'
    )
    expect(wrapper.get('[data-testid="brand-config-preflight-item-ai-welcome"]').text()).toContain(
      '待完善'
    )
  })
})
