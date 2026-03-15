import { describe, expect, it } from 'vitest'

import { createHttpRouteRegistry } from '../routeRegistry.js'

describe('http route registry', () => {
  it('binds event routes to collect handlers', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toEqual(
      expect.arrayContaining(['events.collect', 'events.collect-batch'])
    )

    expect(
      registry['events.collect']({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      accepted: 1,
      requestId: 'req_1',
      status: 'accepted'
    })

    expect(
      registry['events.collect-batch']({
        body: {
          events: [
            {
              event: 'page_view',
              timestamp: '2026-03-15T10:00:00Z'
            },
            {
              event: 'quiz_start',
              timestamp: '2026-03-15T10:00:05Z'
            }
          ]
        },
        now: '2026-03-15T10:00:10Z',
        requestId: 'req_batch_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      accepted: 2,
      requestId: 'req_batch_1',
      status: 'accepted'
    })
  })

  it('binds runtime config preview requests to a stable preview response', async () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('runtime-config.get')

    expect(
      await registry['runtime-config.get']({
        params: {
          brandId: 'brand_001'
        },
        query: {
          preview: true,
          version: 7
        },
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).toEqual({
      draftVersion: 7,
      providerMeta: {
        provider: 'seed-factory',
        sourceMode: 'draft'
      },
      runtimeConfig: {
        brand: {
          name: 'brand_001 示例品牌',
          slogan: '品牌预览骨架已连接'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      sourceMode: 'draft',
      templateId: 'preview-brand_001'
    })
  })

  it('routes published source mode requests through the runtime provider', async () => {
    const providerCalls = []
    const registry = createHttpRouteRegistry({
      loadPreviewRuntimeConfig: async (input) => {
        providerCalls.push(input)

        return {
          draftVersion: input.draftVersion,
          providerMeta: {
            provider: 'cloudbase-adapter-skeleton',
            sourceMode: input.sourceMode
          },
          runtimeConfig: {
            brand: {
              name: '已发布品牌',
              slogan: '发布态配置'
            },
            modules: ['hero'],
            themeVars: {
              '--brand-accent': '#123456'
            }
          },
          sourceMode: input.sourceMode,
          templateId: 'published-template'
        }
      }
    })

    expect(
      await registry['runtime-config.get']({
        params: {
          brandId: 'brand_001'
        },
        query: {
          preview: true,
          sourceMode: 'published',
          version: 7
        },
        tokenPayload: {
          actor_type: 'super_admin',
          role: 'super_admin',
          sub: 'super_001'
        }
      })
    ).toEqual({
      draftVersion: 7,
      providerMeta: {
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '已发布品牌',
          slogan: '发布态配置'
        },
        modules: ['hero'],
        themeVars: {
          '--brand-accent': '#123456'
        }
      },
      sourceMode: 'published',
      templateId: 'published-template'
    })

    expect(providerCalls).toEqual([
      {
        brandId: 'brand_001',
        draftVersion: 7,
        preview: true,
        sourceMode: 'published'
      }
    ])
  })

  it('rejects preview requests when the brand member belongs to another brand', async () => {
    const registry = createHttpRouteRegistry()

    await expect(
      registry['runtime-config.get']({
        params: {
          brandId: 'brand_002'
        },
        query: {
          preview: true,
          version: 7
        },
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).rejects.toMatchObject({
      code: 'preview_forbidden',
      hint: '请切换品牌身份或联系管理员开通预览权限',
      message: '当前账号没有预览该品牌配置的权限',
      status: 403
    })
  })

  it('uses an injected runtime config provider for preview responses', async () => {
    const providerCalls = []
    const registry = createHttpRouteRegistry({
      loadPreviewRuntimeConfig: async (input) => {
        providerCalls.push(input)

        return {
          draftVersion: input.draftVersion,
          runtimeConfig: {
            brand: {
              name: '注入式品牌',
              slogan: '通过 provider 提供'
            },
            modules: ['hero', 'story-strip'],
            themeVars: {
              '--brand-accent': '#123456'
            }
          },
          templateId: 'provider-template'
        }
      }
    })

    expect(
      await registry['runtime-config.get']({
        params: {
          brandId: 'brand_009'
        },
        query: {
          preview: true,
          version: 12
        },
        tokenPayload: {
          actor_type: 'super_admin',
          role: 'super_admin',
          sub: 'super_001'
        }
      })
    ).toEqual({
      draftVersion: 12,
      providerMeta: undefined,
      runtimeConfig: {
        brand: {
          name: '注入式品牌',
          slogan: '通过 provider 提供'
        },
        modules: ['hero', 'story-strip'],
        themeVars: {
          '--brand-accent': '#123456'
        }
      },
      sourceMode: 'draft',
      templateId: 'provider-template'
    })

    expect(providerCalls).toEqual([
      {
        brandId: 'brand_009',
        draftVersion: 12,
        preview: true,
        sourceMode: 'draft'
      }
    ])
  })
})
