import { mount } from '@vue/test-utils'
import { describe, expect, it, vi } from 'vitest'

import LoginPage from '../LoginPage.vue'

const push = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({
    push
  })
}))

describe('login page', () => {
  it('renders a successful consumer login result', async () => {
    const wrapper = mount(LoginPage)

    await wrapper.get('button').trigger('click')
    await new Promise((resolve) => setTimeout(resolve, 0))
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(wrapper.text()).toContain('登录成功')
    expect(wrapper.text()).toContain('brand_001')
    expect(wrapper.text()).toContain('usr_brand_001')
  })
})
