import { describe, expect, it } from 'vitest'

import {
  AUTH_AUDIENCES,
  PLATFORM_ROLES,
  createAuthContext,
  createTenantContext,
  createRuntimeConfigEnvelope,
  createTrackedEvent,
  EVENT_COLLECT_ENDPOINT,
  EVENT_COLLECT_BATCH_ENDPOINT,
  EVENT_SCHEMA_VERSION,
  IDEMPOTENCY_HEADER,
  TRACKED_EVENT_NAMES
} from '../index'

describe('shared contracts', () => {
  it('exports stable auth and tenant primitives', () => {
    expect(AUTH_AUDIENCES).toEqual(['consumer', 'brand-admin', 'super-admin'])
    expect(PLATFORM_ROLES).toContain('brand_admin')

    expect(
      createAuthContext({
        userId: 'user_1',
        audience: 'brand-admin',
        role: 'brand_admin',
        brandId: 'brand_1'
      })
    ).toEqual({
      audience: 'brand-admin',
      brandId: 'brand_1',
      role: 'brand_admin',
      userId: 'user_1'
    })

    expect(createTenantContext({ brandId: 'brand_1' })).toEqual({
      brandId: 'brand_1',
      scope: 'brand'
    })
  })

  it('exports runtime config envelope helpers for published brand config', () => {
    expect(
      createRuntimeConfigEnvelope({
        brandId: 'brand_1',
        version: 3,
        templateId: 'classic-landing',
        status: 'published'
      })
    ).toEqual({
      brandId: 'brand_1',
      status: 'published',
      templateId: 'classic-landing',
      version: 3
    })
  })

  it('exports tracked event constants and event builders', () => {
    expect(EVENT_COLLECT_ENDPOINT).toBe('/events/collect')
    expect(EVENT_COLLECT_BATCH_ENDPOINT).toBe('/events/collect-batch')
    expect(EVENT_SCHEMA_VERSION).toBe('2026-03-15')
    expect(IDEMPOTENCY_HEADER).toBe('Idempotency-Key')
    expect(TRACKED_EVENT_NAMES).toContain('page_view')

    expect(
      createTrackedEvent({
        eventName: 'coupon_claim',
        brandId: 'brand_1',
        source: 'web',
        userId: 'user_1',
        dedupeKey: 'coupon_claim:1'
      })
    ).toEqual({
      brandId: 'brand_1',
      dedupeKey: 'coupon_claim:1',
      eventName: 'coupon_claim',
      schemaVersion: '2026-03-15',
      source: 'web',
      userId: 'user_1'
    })
  })
})
