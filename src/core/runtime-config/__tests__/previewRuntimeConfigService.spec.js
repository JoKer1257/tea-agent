import { describe, expect, it } from 'vitest'

import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigQuery,
  createPreviewRuntimeConfigServiceResponse
} from '../previewRuntimeConfigService.js'

describe('preview runtime config service skeleton', () => {
  it('builds a stable admin preview runtime config query', () => {
    expect(
      createPreviewRuntimeConfigQuery({
        brandId: 'brand_001',
        draftVersion: 7
      })
    ).toEqual({
      path: '/admin/preview/runtime-config',
      query: {
        brandId: 'brand_001',
        draftVersion: '7'
      }
    })
  })

  it('creates a mock compiled runtime config payload', () => {
    expect(
      buildMockPreviewRuntimeConfig({
        brandName: '山雾茶社',
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing'
      })
    ).toEqual({
      runtimeConfig: {
        brand: {
          name: '山雾茶社',
          slogan: '春山新芽，慢火出香'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      templateId: 'classic-landing'
    })
  })

  it('wraps the preview response payload for the admin page', () => {
    expect(
      createPreviewRuntimeConfigServiceResponse({
        draftVersion: 7,
        runtimeConfig: {
          brand: {
            name: '山雾茶社'
          },
          modules: ['hero'],
          themeVars: {
            '--brand-accent': '#2f6b3f'
          }
        },
        templateId: 'classic-landing'
      })
    ).toEqual({
      draftVersion: 7,
      runtimeConfig: {
        brand: {
          name: '山雾茶社'
        },
        modules: ['hero'],
        themeVars: {
          '--brand-accent': '#2f6b3f'
        }
      },
      templateId: 'classic-landing'
    })
  })
})
