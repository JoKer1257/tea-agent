import { describe, expect, it } from 'vitest'

import {
  createAdminDemoSummary,
  createAdminReleaseSnapshot,
  createBrandAdminDemoLinks
} from '../adminDemoSummary'

describe('admin demo summary helper', () => {
  it('derives stable counts from the brand admin demo links', () => {
    const links = createBrandAdminDemoLinks()

    expect(createAdminDemoSummary(links)).toEqual({
      demoCount: 4,
      placeholderCount: 0,
      totalCount: 4
    })
  })

  it('derives release readiness metrics from brand, version, and template grant sources', () => {
    expect(
      createAdminReleaseSnapshot({
        brands: [
          { brandId: 'brand_001', status: 'active' },
          { brandId: 'brand_002', status: 'active' }
        ],
        templateGrantGroups: [
          {
            brandId: 'brand_001',
            grants: [
              { status: 'active', templateId: 'classic-landing' },
              { status: 'revoked', templateId: 'flash-sale' }
            ]
          },
          {
            brandId: 'brand_002',
            grants: [{ status: 'active', templateId: 'coastal-story' }]
          }
        ],
        versionStates: [
          { brandId: 'brand_001', latestDraftVersion: 7, latestPublishedVersion: 5 },
          { brandId: 'brand_002', latestDraftVersion: 3, latestPublishedVersion: 2 }
        ]
      })
    ).toEqual({
      activeBrandCount: 2,
      activeTemplateGrantCount: 2,
      brandsWithPublishedConfig: 2,
      latestPublishedVersion: 5,
      revokedTemplateGrantCount: 1,
      rollbackReadyCount: 2
    })
  })
})
