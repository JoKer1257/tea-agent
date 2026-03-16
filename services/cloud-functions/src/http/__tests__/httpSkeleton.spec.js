import { describe, expect, it } from 'vitest'

import {
  HTTP_ROUTE_IDS,
  createBrandDailyRollupsRequest,
  createBrandRollupHistoryRequest,
  createBrandOverviewMetricsRequest,
  createBrandRollupRunRequest,
  createBrandRollupStatusRequest,
  createCollectBatchRequest,
  createCollectRequest,
  createPlatformOverviewRequest,
  createRuntimeConfigPublishRequest,
  createRuntimeConfigRollbackRequest,
  createRuntimeConfigRequest,
  createRuntimeConfigSaveDraftRequest,
  createRuntimeConfigVersionsRequest
} from '../index.js'

describe('cloud functions http skeleton', () => {
  it('declares the phase 0 route ids', () => {
    expect(HTTP_ROUTE_IDS).toEqual([
      'health.check',
      'auth.token.introspect',
      'auth.wechat.login',
      'analytics.brand-daily-rollups',
      'analytics.brand-overview',
      'analytics.rollup-run',
      'analytics.rollup-history',
      'analytics.rollup-status',
      'analytics.brand-timeseries',
      'analytics.platform-overview',
      'brands.list',
      'brands.update-status',
      'template-grants.list',
      'template-grants.update-status',
      'runtime-config.get',
      'runtime-config.versions',
      'runtime-config.save-draft',
      'runtime-config.publish',
      'runtime-config.rollback',
      'events.collect',
      'events.collect-batch'
    ])
  })

  it('builds stable request payload shapes for runtime config and events', () => {
    expect(
      createRuntimeConfigRequest({
        brandId: 'brand_001',
        preview: true,
        version: 5
      })
    ).toEqual({
      params: { brandId: 'brand_001' },
      query: { preview: true, version: 5 },
      routeId: 'runtime-config.get'
    })

    expect(createRuntimeConfigVersionsRequest({ brandId: 'brand_001' })).toEqual({
      params: { brandId: 'brand_001' },
      routeId: 'runtime-config.versions'
    })

    expect(createBrandOverviewMetricsRequest({ brandId: 'brand_001' })).toEqual({
      query: { brandId: 'brand_001' },
      routeId: 'analytics.brand-overview'
    })

    expect(createBrandDailyRollupsRequest({ brandId: 'brand_001', limit: 7 })).toEqual({
      query: { brandId: 'brand_001', limit: 7 },
      routeId: 'analytics.brand-daily-rollups'
    })

    expect(createBrandRollupStatusRequest()).toEqual({
      query: {},
      routeId: 'analytics.rollup-status'
    })

    expect(createBrandRollupHistoryRequest()).toEqual({
      query: {},
      routeId: 'analytics.rollup-history'
    })

    expect(createBrandRollupRunRequest()).toEqual({
      query: {},
      routeId: 'analytics.rollup-run'
    })

    expect(createPlatformOverviewRequest()).toEqual({
      routeId: 'analytics.platform-overview'
    })

    expect(
      createRuntimeConfigSaveDraftRequest({
        brandId: 'brand_001',
        runtimeConfig: {
          brand: {
            name: '山雾茶社'
          }
        },
        templateId: 'classic-landing',
        version: 8
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        runtimeConfig: {
          brand: {
            name: '山雾茶社'
          }
        },
        templateId: 'classic-landing',
        version: 8
      },
      routeId: 'runtime-config.save-draft'
    })

    expect(createRuntimeConfigPublishRequest({ brandId: 'brand_001', version: 8 })).toEqual({
      body: {
        brand_id: 'brand_001',
        version: 8
      },
      routeId: 'runtime-config.publish'
    })

    expect(createRuntimeConfigRollbackRequest({ brandId: 'brand_001', version: 5 })).toEqual({
      body: {
        brand_id: 'brand_001',
        version: 5
      },
      routeId: 'runtime-config.rollback'
    })

    expect(
      createCollectRequest({
        brandId: 'brand_001',
        event: 'page_view'
      })
    ).toEqual({
      body: {
        brand_id: 'brand_001',
        event: 'page_view'
      },
      routeId: 'events.collect'
    })

    expect(
      createCollectBatchRequest({
        events: [{ brand_id: 'brand_001', event: 'page_view' }]
      })
    ).toEqual({
      body: {
        events: [{ brand_id: 'brand_001', event: 'page_view' }]
      },
      routeId: 'events.collect-batch'
    })
  })
})
