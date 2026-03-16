import { describe, expect, it } from 'vitest'

import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigClient,
  createPreviewRuntimeConfigQuery,
  createPreviewRuntimeConfigServiceResponse,
  normalizePreviewRuntimeConfigEnvelope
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
        aiName: '茶小雅',
        aiWelcome: '欢迎来到山雾茶社',
        brandName: '山雾茶社',
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing'
      })
    ).toEqual({
      runtimeConfig: {
        brand: {
          aiName: '茶小雅',
          aiWelcome: '欢迎来到山雾茶社',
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
            aiName: '山海茶灵',
            aiWelcome: '先闻海风，再观茶汤。',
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
          aiName: '山海茶灵',
          aiWelcome: '先闻海风，再观茶汤。',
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

  it('normalizes a runtime-config envelope into the preview page contract', () => {
    expect(
      normalizePreviewRuntimeConfigEnvelope({
        brandId: 'brand_001',
        draftVersion: 7,
        envelope: {
          data: {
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
          },
          meta: {
            telemetry: {
              durationMs: 24
            }
          },
          requestId: 'req_preview_1',
          routeId: 'runtime-config.get',
          success: true
        }
      })
    ).toEqual({
      request: {
        draftVersion: '7',
        latencyMs: 24,
        path: '/admin/preview/runtime-config',
        query: {
          brandId: 'brand_001',
          draftVersion: '7'
        },
        requestId: 'req_preview_1',
        source: 'runtime-config.get'
      },
      serviceResponse: {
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
      }
    })
  })

  it('builds a preview runtime client around a request executor', async () => {
    const calls = []
    const client = createPreviewRuntimeConfigClient({
      requestPreviewRuntimeConfig: async (request) => {
        calls.push(request)

        return {
          data: {
            draftVersion: 3,
            runtimeConfig: {
              brand: {
                aiName: '潮汐茶灵',
                aiWelcome: '请先告诉我你喜欢的茶感。',
                name: '潮汐茶铺'
              },
              modules: ['hero', 'story-strip'],
              themeVars: {
                '--brand-accent': '#0b6e69'
              }
            },
            templateId: 'coastal-story'
          },
          meta: {
            telemetry: {
              durationMs: 31
            }
          },
          requestId: 'req_preview_2',
          routeId: 'runtime-config.get',
          success: true
        }
      }
    })

    const result = await client({
      brandId: 'brand_002',
      draftVersion: 3,
      tokenPayload: {
        actor_type: 'brand_member',
        brand_id: 'brand_002',
        sub: 'member_002'
      }
    })

    expect(calls).toEqual([
      {
        params: {
          brandId: 'brand_002'
        },
        query: {
          preview: true,
          version: 3
        },
        routeId: 'runtime-config.get',
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_002',
          sub: 'member_002'
        }
      }
    ])

    expect(result).toEqual({
      request: {
        draftVersion: '3',
        latencyMs: 31,
        path: '/admin/preview/runtime-config',
        query: {
          brandId: 'brand_002',
          draftVersion: '3'
        },
        requestId: 'req_preview_2',
        source: 'runtime-config.get'
      },
        serviceResponse: {
          draftVersion: 3,
          runtimeConfig: {
            brand: {
              aiName: '潮汐茶灵',
              aiWelcome: '请先告诉我你喜欢的茶感。',
              name: '潮汐茶铺'
            },
          modules: ['hero', 'story-strip'],
          themeVars: {
            '--brand-accent': '#0b6e69'
          }
        },
        templateId: 'coastal-story'
      }
    })
  })
})
