import { describe, expect, it } from 'vitest'

import {
  createCloudBasePreviewSeedAdapter,
  createCloudBasePreviewSeedRequest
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
      slogan: '从 CloudBase 适配层返回',
      templateId: 'cloudbase-brand-template'
    })
  })
})
