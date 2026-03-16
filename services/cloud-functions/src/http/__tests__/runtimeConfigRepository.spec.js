import { describe, expect, it } from 'vitest'

import {
  createMockRuntimeConfigRepository,
  createRuntimeConfigDocumentId
} from '../runtimeConfigRepository.js'

describe('runtime config repository', () => {
  it('lists draft and published versions for a brand', () => {
    const repository = createMockRuntimeConfigRepository()

    expect(repository.listVersions({ brandId: 'brand_001' })).toEqual({
      brandId: 'brand_001',
      draftVersions: [7, 6],
      latestDraftVersion: 7,
      latestPublishedVersion: 5,
      publishedVersions: [5]
    })
  })

  it('saves a draft document and publishes it into the published namespace', () => {
    const repository = createMockRuntimeConfigRepository({
      seedDocuments: []
    })
    const runtimeConfig = {
      brand: {
        name: '联调品牌',
        slogan: '先保存草稿，再发布配置'
      },
      modules: ['hero'],
      themeVars: {
        '--brand-accent': '#0f4a3c'
      }
    }

    const draftDocument = repository.saveDraft({
      brandId: 'brand_009',
      runtimeConfig,
      templateId: 'phase1-template',
      version: 2
    })

    expect(draftDocument.documentId).toBe('draft_brand_009_v2')
    expect(
      repository.getDocument({
        brandId: 'brand_009',
        sourceMode: 'draft',
        version: 2
      })
    ).toMatchObject({
      brandName: '联调品牌',
      sourceMode: 'draft',
      templateId: 'phase1-template'
    })

    expect(repository.publishDraft({ brandId: 'brand_009', version: 2 })).toMatchObject({
      documentId: 'published_brand_009_v2',
      sourceMode: 'published'
    })
  })

  it('rolls back a published version into the next published version slot', () => {
    const repository = createMockRuntimeConfigRepository()

    expect(repository.rollbackPublished({ brandId: 'brand_001', version: 5 })).toMatchObject({
      documentId: 'published_brand_001_v8',
      rolledBackFromVersion: 5,
      sourceMode: 'published',
      version: 8
    })

    expect(repository.listVersions({ brandId: 'brand_001' })).toEqual({
      brandId: 'brand_001',
      draftVersions: [7, 6],
      latestDraftVersion: 7,
      latestPublishedVersion: 8,
      publishedVersions: [8, 5]
    })
  })

  it('creates stable document ids for runtime config versions', () => {
    expect(
      createRuntimeConfigDocumentId({
        brandId: 'brand_001',
        sourceMode: 'published',
        version: 5
      })
    ).toBe('published_brand_001_v5')
  })
})
