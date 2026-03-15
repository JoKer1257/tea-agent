import { describe, expect, it } from 'vitest'

import {
  assertBrandPreviewAccess,
  canPreviewBrandConfig,
  createPreviewForbiddenError
} from '../previewAccess.js'

describe('preview access contract', () => {
  it('allows a brand member to preview only their own brand', () => {
    expect(
      canPreviewBrandConfig({
        actorType: 'brand_member',
        requestedBrandId: 'brand_001',
        tokenBrandId: 'brand_001'
      })
    ).toEqual({
      allowed: true,
      scope: 'brand_member'
    })

    expect(
      canPreviewBrandConfig({
        actorType: 'brand_member',
        requestedBrandId: 'brand_002',
        tokenBrandId: 'brand_001'
      })
    ).toEqual({
      allowed: false,
      error: createPreviewForbiddenError()
    })
  })

  it('allows super admins to preview any brand', () => {
    expect(
      canPreviewBrandConfig({
        actorType: 'super_admin',
        requestedBrandId: 'brand_888'
      })
    ).toEqual({
      allowed: true,
      scope: 'super_admin'
    })
  })

  it('rejects consumers and anonymous actors with a stable forbidden error', () => {
    expect(
      canPreviewBrandConfig({
        actorType: 'consumer',
        requestedBrandId: 'brand_001',
        tokenBrandId: 'brand_001'
      })
    ).toEqual({
      allowed: false,
      error: createPreviewForbiddenError()
    })

    try {
      assertBrandPreviewAccess({
        actorType: 'anonymous',
        requestedBrandId: 'brand_001'
      })
    } catch (error) {
      expect(error).toMatchObject({
        code: 'preview_forbidden',
        status: 403
      })
    }
  })
})
