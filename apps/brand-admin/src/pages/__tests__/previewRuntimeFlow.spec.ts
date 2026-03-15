import { describe, expect, it } from 'vitest'

import {
  createPreviewDemoActorTokenPayload,
  createPreviewDataSourceOptions,
  createPreviewRuntimeSourceOptions,
  createPreviewRuntimeApiLoader,
  createBrandConfigPreviewPageProps,
  loadBrandConfigPreviewPageProps
} from '../previewRuntimeFlow'
import { createPreviewRuntimeConfigServiceResponse } from '../../../../../src/core/runtime-config/previewRuntimeConfigService.js'

describe('preview runtime flow', () => {
  it('turns preview service output into page-ready preview props', () => {
    expect(
      createBrandConfigPreviewPageProps({
        brandId: 'brand_001',
        brandName: '山雾茶社',
        draftVersion: 7,
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing'
      })
    ).toEqual({
      preview: {
        brandName: '山雾茶社',
        draftVersion: 7,
        moduleCountLabel: '3 个模块',
        modules: ['hero', 'product-grid', 'coupon-strip'],
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing',
        themeTokenCount: 2
      }
    })
  })

  it('loads preview props through an async mock api loader', async () => {
    const result = await loadBrandConfigPreviewPageProps({
      fixtureId: 'tidal-tea'
    })

    expect(result).toEqual({
      provider: {
        collection: undefined,
        documentId: undefined,
        envId: undefined,
        provider: 'seed-factory',
        sourceLabel: '草稿预览',
        sourceMode: 'draft'
      },
      preview: {
        brandName: 'brand_002 示例品牌',
        draftVersion: 3,
        moduleCountLabel: '3 个模块',
        modules: ['hero', 'product-grid', 'coupon-strip'],
        slogan: '品牌预览骨架已连接',
        templateId: 'preview-brand_002',
        themeTokenCount: 2
      },
      request: {
        draftVersion: '3',
        latencyMs: 18,
        path: '/admin/preview/runtime-config',
        query: {
          brandId: 'brand_002',
          draftVersion: '3',
          sourceMode: 'draft'
        },
        requestId: 'req_preview_brand_002',
        source: 'runtime-config.get'
      }
    })
  })

  it('creates actor-aware token payloads for the demo preview client', () => {
    expect(
      createPreviewDemoActorTokenPayload({
        actorMode: 'brand_owner',
        fixtureBrandId: 'brand_001'
      })
    ).toMatchObject({
      actor_type: 'brand_member',
      brand_id: 'brand_001',
      role: 'brand_admin'
    })

    expect(
      createPreviewDemoActorTokenPayload({
        actorMode: 'other_brand_member',
        fixtureBrandId: 'brand_001'
      })
    ).toMatchObject({
      actor_type: 'brand_member',
      brand_id: 'brand_shadow_001'
    })

    expect(
      createPreviewDemoActorTokenPayload({
        actorMode: 'super_admin',
        fixtureBrandId: 'brand_001'
      })
    ).toMatchObject({
      actor_type: 'super_admin',
      role: 'super_admin'
    })
  })

  it('exposes fixture and runtime data source modes for the preview demo', () => {
    expect(createPreviewDataSourceOptions()).toEqual([
      {
        label: 'Runtime Client',
        value: 'runtime'
      },
      {
        label: 'Fixture Seed',
        value: 'fixture'
      }
    ])
  })

  it('rejects with a stable mock api error in failure mode', async () => {
    await expect(
      loadBrandConfigPreviewPageProps({
        fixtureId: 'mountain-mist',
        responseMode: 'failure'
      })
    ).rejects.toMatchObject({
      code: 'preview_fetch_failed',
      hint: '切回成功后可重试示例请求',
      message: '模拟接口异常'
    })
  })

  it('rejects with a stable forbidden error in forbidden mode', async () => {
    await expect(
      loadBrandConfigPreviewPageProps({
        fixtureId: 'mountain-mist',
        responseMode: 'forbidden'
      })
    ).rejects.toMatchObject({
      code: 'preview_forbidden',
      hint: '请切换品牌身份或联系管理员开通预览权限',
      message: '当前账号没有预览该品牌配置的权限'
    })
  })

  it('rejects with a stable missing-config error in missing mode', async () => {
    await expect(
      loadBrandConfigPreviewPageProps({
        fixtureId: 'mountain-mist',
        responseMode: 'missing',
        runtimeSourceMode: 'published'
      })
    ).rejects.toMatchObject({
      code: 'runtime_config_not_found',
      hint: '请先发布该品牌的运行时配置后再查看发布态预览',
      message: '未找到该品牌的已发布运行时配置'
    })
  })

  it('supports injecting a preview service adapter for async demo flows', async () => {
    const adapterCalls: Array<Record<string, unknown>> = []
    const loadFromAdapter = createPreviewRuntimeApiLoader({
      loadPreviewRuntimeConfig: async (input) => {
        adapterCalls.push(input)

        return {
          request: {
            latencyMs: 26,
            path: '/admin/preview/runtime-config',
            query: {
              brandId: input.brandId,
              draftVersion: String(input.draftVersion)
            },
            source: 'custom-preview-adapter'
          },
          serviceResponse: {
            ...createPreviewRuntimeConfigServiceResponse({
              draftVersion: input.draftVersion,
              runtimeConfig: {
                brand: {
                  name: '可注入品牌',
                  slogan: '通过适配器返回的数据'
                },
                modules: ['hero', 'story-strip'],
                themeVars: {
                  '--brand-accent': '#123456'
                }
              },
              templateId: 'adapter-template'
            }),
            providerMeta: {
              provider: 'cloudbase-adapter-skeleton',
              sourceMode: 'published'
            },
            sourceMode: 'published'
          }
        }
      }
    })

    const result = await loadFromAdapter({
      fixtureId: 'mountain-mist'
    })

    expect(adapterCalls).toEqual([
      {
        actorMode: 'brand_owner',
        brandId: 'brand_001',
        dataSourceMode: 'runtime',
        draftVersion: 7,
        fixtureId: 'mountain-mist',
        runtimeSourceMode: 'draft',
        responseMode: 'success'
      }
    ])

    expect(result).toEqual({
      provider: {
        collection: undefined,
        documentId: undefined,
        envId: undefined,
        provider: 'cloudbase-adapter-skeleton',
        sourceLabel: '已发布配置',
        sourceMode: 'published'
      },
      preview: {
        brandName: '可注入品牌',
        draftVersion: 7,
        moduleCountLabel: '2 个模块',
        modules: ['hero', 'story-strip'],
        slogan: '通过适配器返回的数据',
        templateId: 'adapter-template',
        themeTokenCount: 1
      },
      request: {
        latencyMs: 26,
        path: '/admin/preview/runtime-config',
        query: {
          brandId: 'brand_001',
          draftVersion: '7',
          sourceMode: 'draft'
        },
        source: 'custom-preview-adapter'
      }
    })
  })

  it('can load preview props from the fixture seed mode', async () => {
    const result = await loadBrandConfigPreviewPageProps({
      dataSourceMode: 'fixture',
      fixtureId: 'mountain-mist'
    })

    expect(result).toEqual({
      provider: {
        collection: undefined,
        documentId: undefined,
        envId: undefined,
        provider: 'fixture-seed',
        sourceLabel: '本地示例数据',
        sourceMode: 'fixture'
      },
      preview: {
        brandName: '山雾茶社',
        draftVersion: 7,
        moduleCountLabel: '3 个模块',
        modules: ['hero', 'product-grid', 'coupon-strip'],
        slogan: '春山新芽，慢火出香',
        templateId: 'classic-landing',
        themeTokenCount: 2
      },
      request: {
        draftVersion: '7',
        latencyMs: 0,
        path: '/admin/preview/runtime-config',
        query: {
          brandId: 'brand_001',
          draftVersion: '7',
          sourceMode: 'fixture'
        },
        requestId: 'fixture_brand_001_7',
        source: 'fixture-seed'
      }
    })
  })

  it('exposes draft and published runtime source options for the demo', () => {
    expect(createPreviewRuntimeSourceOptions()).toEqual([
      {
        label: '草稿预览',
        value: 'draft'
      },
      {
        label: '已发布配置',
        value: 'published'
      }
    ])
  })

  it('passes published runtime source mode to the injected adapter', async () => {
    const adapterCalls: Array<Record<string, unknown>> = []
    const loadFromAdapter = createPreviewRuntimeApiLoader({
      loadPreviewRuntimeConfig: async (input) => {
        adapterCalls.push(input)

        return {
          request: {
            latencyMs: 10,
            path: '/admin/preview/runtime-config',
            query: {
              brandId: input.brandId,
              draftVersion: String(input.draftVersion),
              sourceMode: String(input.runtimeSourceMode)
            },
            source: 'runtime-config.get'
          },
          serviceResponse: {
            ...createPreviewRuntimeConfigServiceResponse({
              draftVersion: input.draftVersion,
              runtimeConfig: {
                brand: {
                  name: '发布态品牌',
                  slogan: '读取已发布配置'
                },
                modules: ['hero'],
                themeVars: {
                  '--brand-accent': '#123456'
                }
              },
              templateId: 'published-template'
            }),
            providerMeta: {
              provider: 'cloudbase-adapter-skeleton',
              sourceMode: 'published'
            },
            sourceMode: 'published'
          }
        }
      }
    })

    const result = await loadFromAdapter({
      fixtureId: 'tidal-tea',
      runtimeSourceMode: 'published'
    })

    expect(adapterCalls).toEqual([
      {
        actorMode: 'brand_owner',
        brandId: 'brand_002',
        dataSourceMode: 'runtime',
        draftVersion: 3,
        fixtureId: 'tidal-tea',
        responseMode: 'success',
        runtimeSourceMode: 'published'
      }
    ])
    expect(result.provider).toEqual({
      provider: 'cloudbase-adapter-skeleton',
      sourceLabel: '已发布配置',
      sourceMode: 'published'
    })
    expect(result.request.query).toEqual({
      brandId: 'brand_002',
      draftVersion: '3',
      sourceMode: 'published'
    })
  })
})
