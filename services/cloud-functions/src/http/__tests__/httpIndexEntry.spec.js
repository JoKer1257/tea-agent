import { describe, expect, it } from 'vitest'

import {
  createTemplateGrantsRequest,
  createUpdateTemplateGrantRequest,
  createBrandListRequest,
  createBrandRollupHistoryRequest,
  createBrandRollupRunRequest,
  createBrandRollupStatusRequest,
  createUpdateBrandStatusRequest,
  HTTP_ROUTE_IDS,
  createRuntimeConfigPublishRequest,
  createRuntimeConfigRequest,
  createRuntimeConfigSaveDraftRequest,
  createRuntimeConfigVersionsRequest,
  createWeChatAuthRequest,
  handleHttpRequest
} from '../index.js'

describe('http index entry', () => {
  it('extends the route list with auth wechat login and request builders', () => {
    expect(HTTP_ROUTE_IDS).toContain('auth.wechat.login')
    expect(HTTP_ROUTE_IDS).toContain('brands.list')
    expect(HTTP_ROUTE_IDS).toContain('brands.update-status')
    expect(HTTP_ROUTE_IDS).toContain('template-grants.list')
    expect(HTTP_ROUTE_IDS).toContain('runtime-config.get')
    expect(HTTP_ROUTE_IDS).toContain('runtime-config.versions')
    expect(HTTP_ROUTE_IDS).toContain('analytics.rollup-history')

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
      createBrandListRequest()
    ).toEqual({
      routeId: 'brands.list'
    })

    expect(
      createBrandRollupStatusRequest({
        eventsCollection: 'events_raw_phase1',
        runCollection: 'analytics_rollup_runs_phase1',
        scheduledHour: 2
      })
    ).toEqual({
      query: {
        eventsCollection: 'events_raw_phase1',
        runCollection: 'analytics_rollup_runs_phase1',
        scheduledHour: 2
      },
      routeId: 'analytics.rollup-status'
    })

    expect(
      createBrandRollupHistoryRequest({
        brandId: 'brand_001',
        limit: 8
      })
    ).toEqual({
      query: {
        brandId: 'brand_001',
        limit: 8
      },
      routeId: 'analytics.rollup-history'
    })

    expect(
      createBrandRollupRunRequest({
        brandId: 'brand_001',
        dateFrom: '2026-03-16',
        dateTo: '2026-03-16',
        forceRebuild: true
      })
    ).toEqual({
      query: {
        brandId: 'brand_001',
        dateFrom: '2026-03-16',
        dateTo: '2026-03-16',
        forceRebuild: true
      },
      routeId: 'analytics.rollup-run'
    })

    expect(
      createUpdateBrandStatusRequest({
        brandId: 'brand_001',
        status: 'suspended'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        status: 'suspended'
      },
      routeId: 'brands.update-status'
    })

    expect(
      createTemplateGrantsRequest({
        brandId: 'brand_001'
      })
    ).toEqual({
      query: {
        brandId: 'brand_001'
      },
      routeId: 'template-grants.list'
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
        providerMeta: undefined,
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
        sourceMode: 'draft',
        templateId: 'classic-landing'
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

  it('dispatches runtime-config version queries through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createRuntimeConfigVersionsRequest({
          brandId: 'brand_001'
        }),
        requestId: 'req_versions_1'
      })
    ).toEqual({
      data: {
        brandId: 'brand_001',
        draftVersions: [7, 6],
        latestDraftVersion: 7,
        latestPublishedVersion: 5,
        publishedVersions: [5]
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_versions_1',
      routeId: 'runtime-config.versions',
      success: true,
      trace: {
        handler: 'runtime-config.versions',
        requestId: 'req_versions_1',
        routeId: 'runtime-config.versions'
      }
    })
  })

  it('dispatches brand list queries through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createBrandListRequest(),
        requestId: 'req_brand_list_1'
      })
    ).toEqual({
      data: {
        brands: [
          {
            brandId: 'brand_001',
            brandName: '山雾茶社',
            latestDraftVersion: 7,
            latestPublishedVersion: 5,
            status: 'active',
            templateId: 'classic-landing'
          },
          {
            brandId: 'brand_002',
            brandName: '潮汐茶铺',
            latestDraftVersion: 3,
            latestPublishedVersion: 2,
            status: 'active',
            templateId: 'coastal-story'
          }
        ],
        total: 2
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_brand_list_1',
      routeId: 'brands.list',
      success: true,
      trace: {
        handler: 'brands.list',
        requestId: 'req_brand_list_1',
        routeId: 'brands.list'
      }
    })
  })

  it('dispatches brand status updates through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createUpdateBrandStatusRequest({
          brandId: 'brand_001',
          status: 'suspended'
        }),
        requestId: 'req_brand_status_1'
      })
    ).toEqual({
      data: {
        brand: {
          brandId: 'brand_001',
          brandName: '山雾茶社',
          latestDraftVersion: 7,
          latestPublishedVersion: 5,
          status: 'suspended',
          templateId: 'classic-landing'
        },
        updated: true
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_brand_status_1',
      routeId: 'brands.update-status',
      success: true,
      trace: {
        handler: 'brands.update-status',
        requestId: 'req_brand_status_1',
        routeId: 'brands.update-status'
      }
    })
  })

  it('dispatches template grant queries through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createTemplateGrantsRequest({
          brandId: 'brand_001'
        }),
        requestId: 'req_template_grants_1'
      })
    ).toEqual({
      data: {
        brandId: 'brand_001',
        grants: [
          {
            status: 'active',
            templateId: 'classic-landing',
            templateName: '经典品牌主页'
          },
          {
            status: 'active',
            templateId: 'mountain-story',
            templateName: '山野故事模板'
          },
          {
            status: 'revoked',
            templateId: 'flash-sale',
            templateName: '快闪促销模板'
          }
        ],
        total: 3
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_template_grants_1',
      routeId: 'template-grants.list',
      success: true,
      trace: {
        handler: 'template-grants.list',
        requestId: 'req_template_grants_1',
        routeId: 'template-grants.list'
      }
    })
  })

  it('dispatches template grant status updates through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createUpdateTemplateGrantRequest({
          brandId: 'brand_001',
          status: 'active',
          templateId: 'flash-sale'
        }),
        requestId: 'req_template_grants_update_1'
      })
    ).toEqual({
      data: {
        brandId: 'brand_001',
        grant: {
          status: 'active',
          templateId: 'flash-sale',
          templateName: '快闪促销模板'
        },
        updated: true
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_template_grants_update_1',
      routeId: 'template-grants.update-status',
      success: true,
      trace: {
        handler: 'template-grants.update-status',
        requestId: 'req_template_grants_update_1',
        routeId: 'template-grants.update-status'
      }
    })
  })

  it('dispatches save and publish runtime-config mutations through the default http entry', async () => {
    expect(
      await handleHttpRequest({
        ...createRuntimeConfigSaveDraftRequest({
          brandId: 'brand_001',
          runtimeConfig: {
            brand: {
              aiName: '山雾茶灵',
              aiWelcome: '欢迎来到山雾茶社。',
              name: '山雾茶社',
              slogan: '先保存草稿再发布'
            },
            modules: ['hero'],
            themeVars: {
              '--brand-accent': '#305c48'
            }
          },
          templateId: 'classic-landing',
          version: 9
        }),
        requestId: 'req_save_draft_1'
      })
    ).toEqual({
      data: {
        draftVersion: 9,
        providerMeta: {
          documentId: 'draft_brand_001_v9',
          provider: 'runtime-config-repository',
          sourceMode: 'draft'
        },
        saved: true,
        templateId: 'classic-landing'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_save_draft_1',
      routeId: 'runtime-config.save-draft',
      success: true,
      trace: {
        handler: 'runtime-config.save-draft',
        requestId: 'req_save_draft_1',
        routeId: 'runtime-config.save-draft'
      }
    })

    expect(
      await handleHttpRequest({
        ...createRuntimeConfigPublishRequest({
          brandId: 'brand_001',
          version: 9
        }),
        requestId: 'req_publish_1'
      })
    ).toEqual({
      data: {
        providerMeta: {
          documentId: 'published_brand_001_v9',
          provider: 'runtime-config-repository',
          sourceMode: 'published'
        },
        published: true,
        publishedVersion: 9,
        templateId: 'classic-landing'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_publish_1',
      routeId: 'runtime-config.publish',
      success: true,
      trace: {
        handler: 'runtime-config.publish',
        requestId: 'req_publish_1',
        routeId: 'runtime-config.publish'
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

  it('surfaces template grant failures through the shared error envelope', async () => {
    await expect(
      handleHttpRequest({
        ...createRuntimeConfigSaveDraftRequest({
          brandId: 'brand_001',
          runtimeConfig: {
            brand: {
              name: '山雾茶社',
              slogan: '未授权模板保存'
            }
          },
          templateId: 'blocked-template',
          version: 9
        }),
        requestId: 'req_runtime_guard_1'
      })
    ).resolves.toEqual({
      error: {
        code: 'template_grant_forbidden',
        hint: '请先在模板授权中启用对应模板后再保存或发布配置',
        message: '当前品牌未授权使用该模板'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'error'
        }
      },
      requestId: 'req_runtime_guard_1',
      routeId: 'runtime-config.save-draft',
      status: 403,
      success: false,
      trace: {
        handler: 'runtime-config.save-draft',
        requestId: 'req_runtime_guard_1',
        routeId: 'runtime-config.save-draft'
      }
    })
  })
})
