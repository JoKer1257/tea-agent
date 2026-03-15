import { describe, expect, it } from 'vitest'

import {
  createRuntimeConfigRequest,
  createThemeVars,
  normalizeRuntimeConfigEnvelope
} from '../runtimeConfigLoader.js'

describe('runtime config loader', () => {
  it('builds a stable request contract for brand runtime config', () => {
    expect(
      createRuntimeConfigRequest({
        brandId: 'brand_001',
        preview: true,
        version: 3
      })
    ).toEqual({
      path: '/runtime/brands/brand_001/config',
      query: {
        preview: 'true',
        version: '3'
      }
    })
  })

  it('normalizes runtime config into a predictable envelope', () => {
    expect(
      normalizeRuntimeConfigEnvelope({
        brandId: 'brand_001',
        modules: ['hero', 'product-grid'],
        templateId: 'classic-landing',
        theme: {
          accentColor: '#BC611E',
          bgColor: '#F6F2EA',
          primaryColor: '#24392A'
        },
        version: 5
      })
    ).toEqual({
      brandId: 'brand_001',
      modules: ['hero', 'product-grid'],
      templateId: 'classic-landing',
      theme: {
        accentColor: '#BC611E',
        bgColor: '#F6F2EA',
        primaryColor: '#24392A'
      },
      version: 5
    })
  })

  it('creates theme vars with shared fallbacks', () => {
    expect(
      createThemeVars({
        accentColor: '#BC611E',
        bgColor: '#F6F2EA',
        primaryColor: '#24392A'
      })
    ).toEqual({
      '--theme-accent': '#BC611E',
      '--theme-bg': '#F6F2EA',
      '--theme-primary': '#24392A',
      '--theme-text-main': '#0C0A09',
      '--theme-text-sub': '#78716C'
    })
  })
})
