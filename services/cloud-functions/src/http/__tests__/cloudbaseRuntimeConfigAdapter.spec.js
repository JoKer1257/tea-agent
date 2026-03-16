import { describe, expect, it } from 'vitest'

import {
  normalizeCloudBaseRuntimeConfigDocument,
  createCloudBasePreviewSeedAdapter,
  createCloudBasePreviewSeedRequest,
  createRuntimeConfigNotFoundError
} from '../cloudbaseRuntimeConfigAdapter.js'

describe('cloudbase runtime config adapter skeleton', () => {
  it('builds a stable CloudBase preview seed request contract', () => {
    expect(
      createCloudBasePreviewSeedRequest({
        brandId: 'brand_001',
        draftVersion: 7,
        sourceMode: 'draft'
      })
    ).toEqual({
      collection: 'brand_runtime_configs',
      documentId: 'draft_brand_001_v7',
      envId: 'tea-platform-preview',
      sourceMode: 'draft'
    })
  })

  it('creates a CloudBase adapter skeleton around a preview seed loader', async () => {
    const calls = []
    const adapter = createCloudBasePreviewSeedAdapter({
      envId: 'tea-dev-123',
      collection: 'brand_config_versions',
      loadDocument: async (request) => {
        calls.push(request)

        return {
          brandName: '云开发茶铺',
          slogan: '从 CloudBase 适配层返回',
          templateId: 'cloudbase-brand-template'
        }
      }
    })

    const seed = await adapter({
      brandId: 'brand_002',
      draftVersion: 3,
      sourceMode: 'published'
    })

    expect(calls).toEqual([
      {
        collection: 'brand_config_versions',
        documentId: 'published_brand_002_v3',
        envId: 'tea-dev-123',
        sourceMode: 'published'
      }
    ])

    expect(seed).toEqual({
      brandId: 'brand_002',
      brandName: '云开发茶铺',
      draftVersion: 3,
      providerMeta: {
        collection: 'brand_config_versions',
        documentId: 'published_brand_002_v3',
        envId: 'tea-dev-123',
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '云开发茶铺',
          slogan: '从 CloudBase 适配层返回'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      slogan: '从 CloudBase 适配层返回',
      templateId: 'cloudbase-brand-template'
    })
  })

  it('normalizes a CloudBase document with embedded runtime config payload', () => {
    expect(
      normalizeCloudBaseRuntimeConfigDocument({
        document: {
          brandName: '云岭茶坊',
          runtimeConfig: {
            brand: {
              name: '云岭茶坊',
              slogan: '云雾入盏，焙火留香'
            },
            modules: ['hero', 'story-strip'],
            themeVars: {
              '--brand-accent': '#315b3c'
            }
          },
          templateId: 'published-yunling'
        },
        request: {
          brandId: 'brand_003',
          collection: 'brand_runtime_configs',
          documentId: 'published_brand_003_v5',
          envId: 'tea-platform-preview',
          sourceMode: 'published'
        }
      })
    ).toEqual({
      brandId: 'brand_003',
      brandName: '云岭茶坊',
      providerMeta: {
        collection: 'brand_runtime_configs',
        documentId: 'published_brand_003_v5',
        envId: 'tea-platform-preview',
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '云岭茶坊',
          slogan: '云雾入盏，焙火留香'
        },
        modules: ['hero', 'story-strip'],
        themeVars: {
          '--brand-accent': '#315b3c'
        }
      },
      slogan: '云雾入盏，焙火留香',
      templateId: 'published-yunling'
    })
  })

  it('raises a stable not-found error when the CloudBase document is missing', async () => {
    const adapter = createCloudBasePreviewSeedAdapter({
      loadDocument: async () => null
    })

    await expect(
      adapter({
        brandId: 'brand_009',
        draftVersion: 4,
        sourceMode: 'published'
      })
    ).rejects.toEqual(
      createRuntimeConfigNotFoundError({
        brandId: 'brand_009',
        sourceMode: 'published'
      })
    )
  })

  it('uses an env-configured http client when no custom loader is provided', async () => {
    const fetchImpl = async () => ({
      json: async () => ({
        data: {
          document: {
            brandName: '云开发真实配置',
            runtimeConfig: {
              brand: {
                name: '云开发真实配置',
                slogan: '通过 HTTP client 读取'
              },
              modules: ['hero'],
              themeVars: {
                '--brand-accent': '#123456'
              }
            },
            templateId: 'real-http-template'
          }
        }
      }),
      ok: true
    })
    const adapter = createCloudBasePreviewSeedAdapter({
      env: {
        CLOUDBASE_ENV_ID: 'cloud1-demo',
        CLOUDBASE_RUNTIME_CONFIG_TOKEN: 'token_123',
        CLOUDBASE_RUNTIME_CONFIG_URL:
          'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
      },
      fetchImpl
    })

    const seed = await adapter({
      brandId: 'brand_010',
      draftVersion: 6,
      sourceMode: 'published'
    })

    expect(seed).toEqual({
      brandId: 'brand_010',
      brandName: '云开发真实配置',
      draftVersion: 6,
      providerMeta: {
        collection: 'brand_runtime_configs',
        documentId: 'published_brand_010_v6',
        envId: 'tea-platform-preview',
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '云开发真实配置',
          slogan: '通过 HTTP client 读取'
        },
        modules: ['hero'],
        themeVars: {
          '--brand-accent': '#123456'
        }
      },
      slogan: '通过 HTTP client 读取',
      templateId: 'real-http-template'
    })
  })
})
