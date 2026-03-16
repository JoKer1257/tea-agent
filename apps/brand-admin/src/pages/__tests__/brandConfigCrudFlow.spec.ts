import { describe, expect, it } from 'vitest'

import {
  createBrandConfigDraftFromFixture,
  loadBrandConfigVersionState,
  publishBrandConfigDraft,
  saveBrandConfigDraft
} from '../brandConfigCrudFlow'

describe('brand config crud flow', () => {
  it('loads version state from the runtime-config versions contract', async () => {
    await expect(
      loadBrandConfigVersionState({
        fixtureId: 'mountain-mist'
      })
    ).resolves.toEqual({
      brandId: 'brand_001',
      brandName: '山雾茶社',
      nextDraftVersion: 8,
      versions: {
        brandId: 'brand_001',
        draftVersions: [7, 6],
        latestDraftVersion: 7,
        latestPublishedVersion: 5,
        publishedVersions: [5]
      }
    })
  })

  it('creates, saves, and publishes a draft using the shared runtime-config contract', async () => {
    const draft = createBrandConfigDraftFromFixture({
      fixtureId: 'mountain-mist'
    })

    draft.version = 8
    draft.slogan = '联调保存一版新的品牌标语'

    await expect(
      saveBrandConfigDraft({
        fixtureId: 'mountain-mist',
        form: draft
      })
    ).resolves.toMatchObject({
      brandId: 'brand_001',
      result: {
        draftVersion: 8,
        saved: true,
        templateId: 'classic-landing'
      }
    })

    await expect(
      publishBrandConfigDraft({
        fixtureId: 'mountain-mist',
        version: 8
      })
    ).resolves.toMatchObject({
      brandId: 'brand_001',
      result: {
        published: true,
        publishedVersion: 8
      }
    })
  })
})
