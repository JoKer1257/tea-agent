import { describe, expect, it } from 'vitest'

import {
  createPreviewRuntimeConfigProvider,
  createPreviewRuntimeConfigSeed
} from '../runtimeConfigProvider.js'

describe('runtime config provider', () => {
  it('creates a stable preview seed from brand and draft identifiers', () => {
    expect(
      createPreviewRuntimeConfigSeed({
        brandId: 'brand_001',
        draftVersion: 7,
        sourceMode: 'published'
      })
    ).toEqual({
      brandId: 'brand_001',
      brandName: 'brand_001 示例品牌',
      draftVersion: 7,
      providerMeta: {
        provider: 'seed-factory',
        sourceMode: 'published'
      },
      slogan: '品牌预览骨架已连接',
      sourceMode: 'published',
      templateId: 'preview-brand_001'
    })
  })

  it('builds a provider around a seed loader', async () => {
    const calls = []
    const provider = createPreviewRuntimeConfigProvider({
      loadPreviewSeed: async (input) => {
        calls.push(input)

        return {
          brandId: input.brandId,
          brandName: '潮汐茶铺',
          draftVersion: input.draftVersion,
          providerMeta: {
            documentId: 'published_brand_002_v3',
            provider: 'cloudbase-adapter-skeleton',
            sourceMode: 'published'
          },
          slogan: '海风入盏，焙火回甘',
          sourceMode: input.sourceMode,
          templateId: 'coastal-story'
        }
      }
    })

    const result = await provider({
      brandId: 'brand_002',
      draftVersion: 3,
      sourceMode: 'published'
    })

    expect(calls).toEqual([
      {
        brandId: 'brand_002',
        draftVersion: 3,
        sourceMode: 'published'
      }
    ])

    expect(result).toEqual({
      draftVersion: 3,
      providerMeta: {
        documentId: 'published_brand_002_v3',
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '潮汐茶铺',
          slogan: '海风入盏，焙火回甘'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      sourceMode: 'published',
      templateId: 'coastal-story'
    })
  })

  it('uses draft and published loaders based on source mode', async () => {
    const calls = []
    const provider = createPreviewRuntimeConfigProvider({
      loadDraftSeed: async (input) => {
        calls.push({
          loader: 'draft',
          ...input
        })

        return {
          brandId: input.brandId,
          brandName: '草稿品牌',
          draftVersion: input.draftVersion,
          providerMeta: {
            provider: 'draft-loader',
            sourceMode: 'draft'
          },
          slogan: '草稿配置链路',
          sourceMode: 'draft',
          templateId: 'draft-template'
        }
      },
      loadPublishedSeed: async (input) => {
        calls.push({
          loader: 'published',
          ...input
        })

        return {
          brandId: input.brandId,
          brandName: '已发布品牌',
          draftVersion: input.draftVersion,
          providerMeta: {
            provider: 'published-loader',
            sourceMode: 'published'
          },
          slogan: '已发布配置链路',
          sourceMode: 'published',
          templateId: 'published-template'
        }
      }
    })

    const draftResult = await provider({
      brandId: 'brand_001',
      draftVersion: 5,
      sourceMode: 'draft'
    })

    const publishedResult = await provider({
      brandId: 'brand_001',
      draftVersion: 5,
      sourceMode: 'published'
    })

    expect(calls).toEqual([
      {
        brandId: 'brand_001',
        draftVersion: 5,
        loader: 'draft',
        sourceMode: 'draft'
      },
      {
        brandId: 'brand_001',
        draftVersion: 5,
        loader: 'published',
        sourceMode: 'published'
      }
    ])

    expect(draftResult.providerMeta).toEqual({
      provider: 'draft-loader',
      sourceMode: 'draft'
    })
    expect(draftResult.sourceMode).toBe('draft')
    expect(publishedResult.providerMeta).toEqual({
      provider: 'published-loader',
      sourceMode: 'published'
    })
    expect(publishedResult.sourceMode).toBe('published')
  })

  it('uses the cloudbase adapter skeleton as the default published seed loader', async () => {
    const provider = createPreviewRuntimeConfigProvider()

    const result = await provider({
      brandId: 'brand_003',
      draftVersion: 9,
      sourceMode: 'published'
    })

    expect(result.providerMeta).toEqual({
      collection: 'brand_runtime_configs',
      documentId: 'published_brand_003_v9',
      envId: 'tea-platform-preview',
      provider: 'cloudbase-adapter-skeleton',
      sourceMode: 'published'
    })
    expect(result.sourceMode).toBe('published')
    expect(result.templateId).toBe('cloudbase-published-template')
  })

  it('uses the env-configured http client as the default published loader path', async () => {
    const provider = createPreviewRuntimeConfigProvider({
      env: {
        CLOUDBASE_ENV_ID: 'cloud1-demo',
        CLOUDBASE_RUNTIME_CONFIG_TOKEN: 'token_123',
        CLOUDBASE_RUNTIME_CONFIG_URL:
          'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
      },
      fetchImpl: async () => ({
        json: async () => ({
          data: {
            document: {
              brandName: 'HTTP 已发布品牌',
              runtimeConfig: {
                brand: {
                  name: 'HTTP 已发布品牌',
                  slogan: '通过环境变量接入 HTTP client'
                },
                modules: ['hero', 'story-strip'],
                themeVars: {
                  '--brand-accent': '#456789'
                }
              },
              templateId: 'http-published-template'
            }
          }
        }),
        ok: true
      })
    })

    const result = await provider({
      brandId: 'brand_021',
      draftVersion: 2,
      sourceMode: 'published'
    })

    expect(result).toEqual({
      draftVersion: 2,
      providerMeta: {
        collection: 'brand_runtime_configs',
        documentId: 'published_brand_021_v2',
        envId: 'tea-platform-preview',
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: 'HTTP 已发布品牌',
          slogan: '通过环境变量接入 HTTP client'
        },
        modules: ['hero', 'story-strip'],
        themeVars: {
          '--brand-accent': '#456789'
        }
      },
      sourceMode: 'published',
      templateId: 'http-published-template'
    })
  })

  it('uses runtime config returned by the published adapter without rebuilding a mock payload', async () => {
    const provider = createPreviewRuntimeConfigProvider({
      loadPublishedSeed: async () => ({
        brandId: 'brand_007',
        brandName: '山谷茶寮',
        draftVersion: 11,
        providerMeta: {
          provider: 'cloudbase-adapter-skeleton',
          sourceMode: 'published'
        },
        runtimeConfig: {
          brand: {
            name: '山谷茶寮',
            slogan: '读取 CloudBase 文档中的真实配置'
          },
          modules: ['hero', 'benefit-strip'],
          themeVars: {
            '--brand-accent': '#654321'
          }
        },
        slogan: '应被运行时配置覆盖',
        sourceMode: 'published',
        templateId: 'published-real-doc'
      })
    })

    const result = await provider({
      brandId: 'brand_007',
      draftVersion: 11,
      sourceMode: 'published'
    })

    expect(result).toEqual({
      draftVersion: 11,
      providerMeta: {
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '山谷茶寮',
          slogan: '读取 CloudBase 文档中的真实配置'
        },
        modules: ['hero', 'benefit-strip'],
        themeVars: {
          '--brand-accent': '#654321'
        }
      },
      sourceMode: 'published',
      templateId: 'published-real-doc'
    })
  })
})
