import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it } from 'vitest'

import App from '../../App.vue'
import router from '../index.js'

const appFile = resolve(process.cwd(), 'src/App.vue')

describe('app shell', () => {
  beforeEach(async () => {
    await router.push('/')
    await router.isReady()
  })

  it('hides the bottom navigation on the landing route', async () => {
    const wrapper = mount(App, {
      global: {
        plugins: [router]
      }
    })

    expect(wrapper.findComponent({ name: 'BottomNav' }).exists()).toBe(false)
  })

  it('keeps style imports at the top of the style block', () => {
    const source = readFileSync(appFile, 'utf8')
    const styleContent = source.match(/<style[^>]*>([\s\S]*?)<\/style>/)?.[1] ?? ''
    const lines = styleContent
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)

    const firstNonCommentLine = lines.find((line) => !line.startsWith('/*'))

    expect(firstNonCommentLine).toMatch(/^@import /)
  })
})
