import { describe, expect, it } from 'vitest'

import {
  HTTP_ROUTE_IDS,
  createRuntimeConfigRequest,
  createWeChatAuthRequest,
  handleHttpRequest
} from '../index.js'

describe('http index entry', () => {
  it('extends the route list with auth wechat login and request builders', () => {
    expect(HTTP_ROUTE_IDS).toContain('auth.wechat.login')
    expect(HTTP_ROUTE_IDS).toContain('runtime-config.get')

    expect(
      createRuntimeConfigRequest({
        brandId: 'brand_001',
        preview: true,
        sourceMode: 'published',
        version: 7
      })
    ).toEqual({
      params: {
        brandId: 'brand_001'
      },
      query: {
        preview: true,
        sourceMode: 'published',
        version: 7
      },
      routeId: 'runtime-config.get'
    })

    expect(
      createWeChatAuthRequest({
        brandId: 'brand_001',
        code: 'wx_code_123'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        code: 'wx_code_123'
      },
      routeId: 'auth.wechat.login'
    })
  })

  it('dispatches requests through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        routeId: 'events.collect',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      data: {
        accepted: 1,
        requestId: 'req_1',
        status: 'accepted'
      },
      meta: {
        actorType: 'consumer',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_1',
      routeId: 'events.collect',
      success: true,
      trace: {
        handler: 'events.collect',
        requestId: 'req_1',
        routeId: 'events.collect'
      }
    })
  })

  it('dispatches preview runtime-config requests through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createRuntimeConfigRequest({
          brandId: 'brand_001',
          preview: true,
          version: 7
        }),
        durationMs: 18,
        requestId: 'req_preview_1',
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).toEqual({
      data: {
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
      },
      meta: {
        actorType: 'brand_member',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 18,
          outcome: 'success'
        }
      },
      requestId: 'req_preview_1',
      routeId: 'runtime-config.get',
      success: true,
      trace: {
        handler: 'runtime-config.get',
        requestId: 'req_preview_1',
        routeId: 'runtime-config.get'
      }
    })
  })

  it('dispatches published runtime-config requests with source-mode metadata', async () => {
    expect(
      await handleHttpRequest({
        ...createRuntimeConfigRequest({
          brandId: 'brand_001',
          preview: true,
          sourceMode: 'published',
          version: 7
        }),
        durationMs: 18,
        requestId: 'req_preview_published',
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).toEqual({
      data: {
        draftVersion: 7,
        providerMeta: {
          collection: 'brand_runtime_configs',
          documentId: 'published_brand_001_v7',
          envId: 'tea-platform-preview',
          provider: 'cloudbase-adapter-skeleton',
          sourceMode: 'published'
        },
        runtimeConfig: {
          brand: {
            name: 'published_published_brand_001_v7 示例品牌',
            slogan: 'CloudBase 适配骨架待接真实数据'
          },
          modules: ['hero', 'product-grid', 'coupon-strip'],
          themeVars: {
            '--brand-accent': '#2f6b3f',
            '--brand-bg': '#f7f1e8'
          }
        },
        sourceMode: 'published',
        templateId: 'cloudbase-published-template'
      },
      meta: {
        actorType: 'brand_member',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 18,
          outcome: 'success'
        }
      },
      requestId: 'req_preview_published',
      routeId: 'runtime-config.get',
      success: true,
      trace: {
        handler: 'runtime-config.get',
        requestId: 'req_preview_published',
        routeId: 'runtime-config.get'
      }
    })
  })

  it('returns a forbidden envelope when preview access is denied', async () => {
    expect(
      await handleHttpRequest({
        ...createRuntimeConfigRequest({
          brandId: 'brand_002',
          preview: true,
          version: 7
        }),
        durationMs: 5,
        requestId: 'req_preview_forbidden',
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).toEqual({
      error: {
        code: 'preview_forbidden',
        hint: '请切换品牌身份或联系管理员开通预览权限',
        message: '当前账号没有预览该品牌配置的权限'
      },
      meta: {
        actorType: 'brand_member',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 5,
          outcome: 'error'
        }
      },
      requestId: 'req_preview_forbidden',
      routeId: 'runtime-config.get',
      status: 403,
      success: false,
      trace: {
        handler: 'runtime-config.get',
        requestId: 'req_preview_forbidden',
        routeId: 'runtime-config.get'
      }
    })
  })

  it('returns a stable 404 envelope when published runtime config is missing', async () => {
    expect(
      await handleHttpRequest({
        ...createRuntimeConfigRequest({
          brandId: 'brand_missing',
          preview: true,
          sourceMode: 'published',
          version: 7
        }),
        durationMs: 9,
        requestId: 'req_preview_missing',
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_missing',
          role: 'brand_admin',
          sub: 'member_missing'
        }
      })
    ).toEqual({
      error: {
        code: 'runtime_config_not_found',
        hint: '请先发布该品牌的运行时配置后再查看发布态预览',
        message: '未找到该品牌的已发布运行时配置'
      },
      meta: {
        actorType: 'brand_member',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 9,
          outcome: 'error'
        }
      },
      requestId: 'req_preview_missing',
      routeId: 'runtime-config.get',
      status: 404,
      success: false,
      trace: {
        handler: 'runtime-config.get',
        requestId: 'req_preview_missing',
        routeId: 'runtime-config.get'
      }
    })
  })
})
