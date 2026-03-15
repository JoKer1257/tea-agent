import { config } from '@vue/test-utils'
import { vi } from 'vitest'

config.global.stubs = {
  transition: false,
  'transition-group': false
}

window.scrollTo = vi.fn()
