import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const {
  createGatewayActionHandler,
  createRuntimeConfigDocumentId
} = require('./handler.js')

const createInMemoryDatabase = (seedDocuments = []) => {
  const documents = new Map(seedDocuments.map((document) => [document.documentId, document]))

  return {
    collection: () => ({
      doc: (documentId) => ({
        get: async () => ({
          data: documents.get(documentId) ?? null
        }),
        set: async (document) => {
          documents.set(documentId, {
            ...document,
            documentId
          })
          return {
            id: documentId
          }
        }
      }),
      where: ({ brandId }) => ({
        get: async () => ({
          data: [...documents.values()].filter((document) => document.brandId === brandId)
        })
      })
    })
  }
}

describe('runtime-config gateway handler', () => {
  it('lists versions and saves then publishes drafts through the same collection', async () => {
    const db = createInMemoryDatabase([
      {
        brandId: 'brand_001',
        documentId: 'draft_brand_001_v7',
        sourceMode: 'draft',
        templateId: 'classic-landing',
        version: 7
      },
      {
        brandId: 'brand_001',
        documentId: 'published_brand_001_v5',
        sourceMode: 'published',
        templateId: 'classic-landing',
        version: 5
      }
    ])
    const handler = createGatewayActionHandler({
      getDatabase: () => db
    })

    await expect(
      handler({
        action: 'listVersions',
        brandId: 'brand_001'
      })
    ).resolves.toMatchObject({
      data: {
        brandId: 'brand_001',
        draftVersions: [7],
        latestPublishedVersion: 5
      },
      success: true
    })

    await expect(
      handler({
        action: 'saveDraft',
        brandId: 'brand_001',
        runtimeConfig: {
          brand: {
            name: '山雾茶社',
            slogan: '新保存的一版草稿'
          }
        },
        templateId: 'classic-landing',
        version: 8
      })
    ).resolves.toMatchObject({
      data: {
        draftVersion: 8,
        documentId: 'draft_brand_001_v8',
        saved: true
      },
      success: true
    })

    await expect(
      handler({
        action: 'publishDraft',
        brandId: 'brand_001',
        version: 8
      })
    ).resolves.toMatchObject({
      data: {
        documentId: 'published_brand_001_v8',
        published: true,
        publishedVersion: 8
      },
      success: true
    })
  })

  it('returns a stable not-found contract when publishing a missing draft', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () => createInMemoryDatabase()
    })

    await expect(
      handler({
        action: 'publishDraft',
        brandId: 'brand_404',
        version: 3
      })
    ).resolves.toMatchObject({
      error: {
        code: 'runtime_config_not_found'
      },
      status: 404,
      success: false
    })
  })

  it('rejects saving drafts when the template grant is not active', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () => createInMemoryDatabase()
    })

    await expect(
      handler({
        action: 'saveDraft',
        brandId: 'brand_001',
        runtimeConfig: {
          brand: {
            name: '山雾茶社',
            slogan: '试图保存未授权模板'
          }
        },
        templateId: 'flash-sale',
        version: 9
      })
    ).resolves.toEqual({
      error: {
        code: 'template_grant_forbidden',
        hint: '请先在模板授权中启用对应模板后再保存或发布配置',
        message: '当前品牌未授权使用该模板'
      },
      status: 403,
      success: false
    })
  })

  it('rejects publishing drafts when the template grant is not active', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase([
          {
            brandId: 'brand_001',
            documentId: 'draft_brand_001_v9',
            sourceMode: 'draft',
            templateId: 'flash-sale',
            version: 9
          }
        ])
    })

    await expect(
      handler({
        action: 'publishDraft',
        brandId: 'brand_001',
        version: 9
      })
    ).resolves.toEqual({
      error: {
        code: 'template_grant_forbidden',
        hint: '请先在模板授权中启用对应模板后再保存或发布配置',
        message: '当前品牌未授权使用该模板'
      },
      status: 403,
      success: false
    })
  })

  it('creates stable runtime config document ids', () => {
    expect(
      createRuntimeConfigDocumentId({
        brandId: 'brand_001',
        sourceMode: 'published',
        version: 5
      })
    ).toBe('published_brand_001_v5')
  })
})
