import { describe, expect, it, vi } from 'vitest'

import {
  createCloudBaseRuntimeConfigHttpClient,
  createCloudBaseRuntimeConfigHttpClientFromEnv,
  createCloudBaseRuntimeConfigHttpRequest,
  normalizeCloudBaseRuntimeConfigHttpResponse
} from '../cloudbaseRuntimeConfigHttpClient.js'

describe('cloudbase runtime config http client', () => {
  it('builds a stable HTTP request contract for runtime config documents', () => {
    expect(
      createCloudBaseRuntimeConfigHttpRequest({
        collection: 'brand_runtime_configs',
        documentId: 'published_brand_001_v7',
        envId: 'cloud1-demo',
        token: 'token_123',
        url: 'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
      })
    ).toEqual({
      init: {
        body: JSON.stringify({
          collection: 'brand_runtime_configs',
          documentId: 'published_brand_001_v7',
          envId: 'cloud1-demo'
        }),
        headers: {
          Authorization: 'Bearer token_123',
          'Content-Type': 'application/json'
        },
        method: 'POST'
      },
      url: 'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
    })
  })

  it('normalizes different response envelope shapes into a document payload', () => {
    expect(
      normalizeCloudBaseRuntimeConfigHttpResponse({
        data: {
          document: {
            templateId: 'published-template'
          }
        }
      })
    ).toEqual({
      templateId: 'published-template'
    })

    expect(
      normalizeCloudBaseRuntimeConfigHttpResponse({
        document: {
          templateId: 'top-level-template'
        }
      })
    ).toEqual({
      templateId: 'top-level-template'
    })
  })

  it('returns null for an explicit not found envelope', () => {
    expect(
      normalizeCloudBaseRuntimeConfigHttpResponse({
        error: {
          code: 'runtime_config_not_found'
        },
        success: false
      })
    ).toBeNull()
  })

  it('loads a runtime config document through fetch', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          document: {
            runtimeConfig: {
              brand: {
                name: '云上茶仓'
              }
            },
            templateId: 'published-template'
          }
        }
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigHttpClient({
      fetchImpl,
      token: 'token_123',
      url: 'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
    })

    const document = await client({
      collection: 'brand_runtime_configs',
      documentId: 'published_brand_001_v7',
      envId: 'cloud1-demo'
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document',
      {
        body: JSON.stringify({
          collection: 'brand_runtime_configs',
          documentId: 'published_brand_001_v7',
          envId: 'cloud1-demo'
        }),
        headers: {
          Authorization: 'Bearer token_123',
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
    expect(document).toEqual({
      runtimeConfig: {
        brand: {
          name: '云上茶仓'
        }
      },
      templateId: 'published-template'
    })
  })

  it('builds a client from environment variables only when fully configured', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          document: {
            templateId: 'env-template'
          }
        }
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigHttpClientFromEnv({
      env: {
        CLOUDBASE_ENV_ID: 'cloud1-demo',
        CLOUDBASE_RUNTIME_CONFIG_URL:
          'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document',
        CLOUDBASE_RUNTIME_CONFIG_TOKEN: 'token_456'
      },
      fetchImpl
    })

    expect(client).not.toBeNull()
    expect(
      await client({
        collection: 'brand_runtime_configs',
        documentId: 'published_brand_010_v2',
        envId: 'cloud1-demo'
      })
    ).toEqual({
      templateId: 'env-template'
    })

    expect(
      createCloudBaseRuntimeConfigHttpClientFromEnv({
        env: {
          CLOUDBASE_ENV_ID: 'cloud1-demo'
        },
        fetchImpl
      })
    ).toBeNull()
  })
})
