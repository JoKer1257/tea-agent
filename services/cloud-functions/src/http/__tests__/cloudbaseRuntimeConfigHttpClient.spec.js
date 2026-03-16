import { describe, expect, it, vi } from 'vitest'

import {
  createCloudBaseRuntimeConfigGatewayClient,
  createCloudBaseRuntimeConfigGatewayRequest,
  createCloudBaseRuntimeConfigGatewayClientFromEnv,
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
          action: 'getDocument',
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
          action: 'getDocument',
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
    ).not.toBeNull()
  })

  it('derives the runtime config url from env id and endpoint when no explicit url is provided', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          document: {
            templateId: 'derived-template'
          }
        }
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigHttpClientFromEnv({
      env: {
        CLOUDBASE_ENV_ID: 'cloud1-derived',
        CLOUDBASE_RUNTIME_CONFIG_ENDPOINT: 'preview/runtime-config',
        CLOUDBASE_RUNTIME_CONFIG_TOKEN: 'token_789'
      },
      fetchImpl
    })

    expect(client).not.toBeNull()

    await client({
      collection: 'brand_runtime_configs',
      documentId: 'published_brand_020_v1',
      envId: 'cloud1-derived'
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://cloud1-derived.api.tcloudbasegateway.com/preview/runtime-config',
      expect.any(Object)
    )
  })

  it('falls back to a generic api token when no dedicated runtime token is present', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          document: {
            templateId: 'api-token-template'
          }
        }
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigHttpClientFromEnv({
      env: {
        CLOUDBASE_ENV_ID: 'cloud1-demo',
        CLOUDBASE_API_TOKEN: 'api_token_123'
      },
      fetchImpl
    })

    expect(client).not.toBeNull()

    await client({
      collection: 'brand_runtime_configs',
      documentId: 'published_brand_030_v1',
      envId: 'cloud1-demo'
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer api_token_123'
        })
      })
    )
  })

  it('builds a public http-access client without requiring a token', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          document: {
            templateId: 'public-template'
          }
        }
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigHttpClientFromEnv({
      env: {
        CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
        CLOUDBASE_REGION: 'ap-shanghai',
        CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
      },
      fetchImpl
    })

    expect(client).not.toBeNull()

    await client({
      collection: 'brand_runtime_configs',
      documentId: 'published_brand_001_v5',
      envId: 'prod-2gijgxup3e1a84b0'
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getDocument',
          collection: 'brand_runtime_configs',
          documentId: 'published_brand_001_v5',
          envId: 'prod-2gijgxup3e1a84b0'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('supports template grant list and status update actions through the gateway client', async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce({
        json: async () => ({
          data: {
            brandId: 'brand_001',
            grants: [
              {
                status: 'active',
                templateId: 'classic-landing',
                templateName: '经典品牌主页'
              }
            ],
            total: 1
          },
          success: true
        }),
        ok: true
      })
      .mockResolvedValueOnce({
        json: async () => ({
          data: {
            brandId: 'brand_001',
            grant: {
              status: 'revoked',
              templateId: 'classic-landing',
              templateName: '经典品牌主页'
            },
            updated: true
          },
          success: true
        }),
        ok: true
      })

    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: 'token_123',
      url: 'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
    })

    await expect(
      client.listTemplateGrants({
        brandId: 'brand_001',
        envId: 'cloud1-demo'
      })
    ).resolves.toEqual({
      brandId: 'brand_001',
      grants: [
        {
          status: 'active',
          templateId: 'classic-landing',
          templateName: '经典品牌主页'
        }
      ],
      total: 1
    })

    await expect(
      client.updateTemplateGrantStatus({
        brandId: 'brand_001',
        envId: 'cloud1-demo',
        status: 'revoked',
        templateId: 'classic-landing'
      })
    ).resolves.toEqual({
      brandId: 'brand_001',
      grant: {
        status: 'revoked',
        templateId: 'classic-landing',
        templateName: '经典品牌主页'
      },
      updated: true
    })
  })

  it('builds stable gateway requests for list versions and save draft actions', () => {
    expect(
      createCloudBaseRuntimeConfigGatewayRequest({
        action: 'listVersions',
        body: {
          brandId: 'brand_001',
          collection: 'brand_runtime_configs'
        },
        token: 'token_123',
        url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
      })
    ).toEqual({
      init: {
        body: JSON.stringify({
          action: 'listVersions',
          brandId: 'brand_001',
          collection: 'brand_runtime_configs'
        }),
        headers: {
          Authorization: 'Bearer token_123',
          'Content-Type': 'application/json'
        },
        method: 'POST'
      },
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    expect(
      createCloudBaseRuntimeConfigGatewayRequest({
        action: 'saveDraft',
        body: {
          brandId: 'brand_001',
          runtimeConfig: {
            brand: {
              name: '山雾茶社'
            }
          },
          templateId: 'classic-landing',
          version: 8
        },
        token: null,
        url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
      })
    ).toEqual({
      init: {
        body: JSON.stringify({
          action: 'saveDraft',
          brandId: 'brand_001',
          runtimeConfig: {
            brand: {
              name: '山雾茶社'
            }
          },
          templateId: 'classic-landing',
          version: 8
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      },
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })
  })

  it('builds a gateway client from env and normalizes list/save/publish responses', async () => {
    const fetchImpl = vi
      .fn(async (_url, request) => ({
        json: async () => {
          const body = JSON.parse(request.body)

          if (body.action === 'listVersions') {
            return {
              data: {
                brandId: 'brand_001',
                draftVersions: [8, 7],
                latestDraftVersion: 8,
                latestPublishedVersion: 5,
                publishedVersions: [5]
              },
              success: true
            }
          }

          if (body.action === 'saveDraft') {
            return {
              data: {
                draftVersion: 8,
                saved: true,
                templateId: 'classic-landing'
              },
              requestId: 'req_live_save',
              success: true
            }
          }

          return {
            data: {
              published: true,
              publishedVersion: 8,
              templateId: 'classic-landing'
            },
            requestId: 'req_live_publish',
            success: true
          }
        },
        ok: true
      }))

    const client = createCloudBaseRuntimeConfigGatewayClientFromEnv({
      env: {
        CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
        CLOUDBASE_REGION: 'ap-shanghai',
        CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
      },
      fetchImpl
    })

    expect(client).not.toBeNull()
    await expect(client.listVersions({ brandId: 'brand_001' })).resolves.toEqual({
      brandId: 'brand_001',
      draftVersions: [8, 7],
      latestDraftVersion: 8,
      latestPublishedVersion: 5,
      publishedVersions: [5]
    })
    await expect(
      client.saveDraft({
        brandId: 'brand_001',
        runtimeConfig: {
          brand: {
            name: '山雾茶社'
          }
        },
        templateId: 'classic-landing',
        version: 8
      })
    ).resolves.toEqual({
      draftVersion: 8,
      saved: true,
      templateId: 'classic-landing'
    })
    await expect(
      client.publishDraft({
        brandId: 'brand_001',
        version: 8
      })
    ).resolves.toEqual({
      published: true,
      publishedVersion: 8,
      templateId: 'classic-landing'
    })
  })

  it('dispatches gateway actions through fetch with the action-specific payload', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          published: true,
          publishedVersion: 8
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await client.publishDraft({
      brandId: 'brand_001',
      version: 8
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'publishDraft',
          brandId: 'brand_001',
          collection: 'brand_runtime_configs',
          version: 8
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('posts normalized raw event records through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          accepted: 2,
          collection: 'events_raw'
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: 'token_123',
      url: 'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document'
    })

    await expect(
      client.collectEvents({
        envId: 'cloud1-demo',
        eventsCollection: 'events_raw',
        records: [
          {
            brand_id: 'brand_001',
            event: 'page_view',
            request_id: 'req_collect_1',
            timestamp: '2026-03-16T09:00:00Z',
            user_id: 'usr_1'
          },
          {
            brand_id: 'brand_001',
            event: 'quiz_start',
            request_id: 'req_collect_1',
            timestamp: '2026-03-16T09:00:05Z',
            user_id: 'usr_1'
          }
        ]
      })
    ).resolves.toEqual({
      accepted: 2,
      collection: 'events_raw'
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'collectEvents',
          envId: 'cloud1-demo',
          eventsCollection: 'events_raw',
          records: [
            {
              brand_id: 'brand_001',
              event: 'page_view',
              request_id: 'req_collect_1',
              timestamp: '2026-03-16T09:00:00Z',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_001',
              event: 'quiz_start',
              request_id: 'req_collect_1',
              timestamp: '2026-03-16T09:00:05Z',
              user_id: 'usr_1'
            }
          ]
        }),
        headers: {
          Authorization: 'Bearer token_123',
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries brand overview metrics through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          brandId: 'brand_001',
          metrics: {
            aiChatCount: 1,
            pv: 2,
            scanCount: 1,
            uv: 2
          },
          totalEvents: 4
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(
      client.getBrandOverviewMetrics({
        brandId: 'brand_001',
        eventsCollection: 'events_raw'
      })
    ).resolves.toEqual({
      brandId: 'brand_001',
      metrics: {
        aiChatCount: 1,
        pv: 2,
        scanCount: 1,
        uv: 2
      },
      totalEvents: 4
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getBrandOverviewMetrics',
          brandId: 'brand_001',
          envId: undefined,
          eventsCollection: 'events_raw'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries brand daily rollups through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          brandId: 'brand_001',
          limit: 7,
          rollups: [
            {
              brandId: 'brand_001',
              date: '2026-03-16',
              metrics: {
                pv: 2,
                scanCount: 1,
                uv: 2
              },
              totalEvents: 4
            }
          ]
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(
      client.getBrandDailyRollups({
        brandId: 'brand_001',
        eventsCollection: 'events_raw',
        limit: 7
      })
    ).resolves.toEqual({
      brandId: 'brand_001',
      limit: 7,
      rollups: [
        {
          brandId: 'brand_001',
          date: '2026-03-16',
          metrics: {
            pv: 2,
            scanCount: 1,
            uv: 2
          },
          totalEvents: 4
        }
      ]
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getBrandDailyRollups',
          brandId: 'brand_001',
          envId: undefined,
          eventsCollection: 'events_raw',
          limit: 7
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries brand timeseries metrics through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          brandId: 'brand_001',
          granularity: 'hour',
          limit: 6,
          series: [
            {
              bucket: '2026-03-16T09:00:00Z',
              label: '09:00',
              metrics: {
                aiChatCount: 1,
                pv: 2,
                scanCount: 1,
                uv: 2
              },
              totalEvents: 4
            }
          ]
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(
      client.getBrandTimeseriesMetrics({
        brandId: 'brand_001',
        eventsCollection: 'events_raw',
        granularity: 'hour',
        limit: 6
      })
    ).resolves.toEqual({
      brandId: 'brand_001',
      granularity: 'hour',
      limit: 6,
      series: [
        {
          bucket: '2026-03-16T09:00:00Z',
          label: '09:00',
          metrics: {
            aiChatCount: 1,
            pv: 2,
            scanCount: 1,
            uv: 2
          },
          totalEvents: 4
        }
      ]
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getBrandTimeseriesMetrics',
          brandId: 'brand_001',
          envId: undefined,
          eventsCollection: 'events_raw',
          granularity: 'hour',
          limit: 6
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries platform overview metrics through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          activeBrands: 2,
          metrics: {
            aiChatCount: 1,
            pv: 3,
            scanCount: 1,
            uv: 3
          },
          topBrands: [
            {
              brandId: 'brand_001',
              latestDate: '2026-03-16',
              totalEvents: 6
            }
          ],
          totalEvents: 7
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(
      client.getPlatformOverviewMetrics({
        eventsCollection: 'events_raw'
      })
    ).resolves.toEqual({
      activeBrands: 2,
      metrics: {
        aiChatCount: 1,
        pv: 3,
        scanCount: 1,
        uv: 3
      },
      topBrands: [
        {
          brandId: 'brand_001',
          latestDate: '2026-03-16',
          totalEvents: 6
        }
      ],
      totalEvents: 7
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getPlatformOverviewMetrics',
          envId: undefined,
          eventsCollection: 'events_raw'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries rollup scheduler status through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          collection: 'events_raw',
          lagDays: 1,
          lastFailureAt: null,
          lastSuccessAt: '2026-03-18T00:30:00.000Z',
          lastEventDate: '2026-03-17',
          nextRunAt: '2026-03-18T02:00:00.000Z',
          pendingDates: ['2026-03-18'],
          recommendedAction: 'run_daily_rollup',
          schedulerEnabled: true,
          totalRawEvents: 4
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(client.getRollupSchedulerStatus({ eventsCollection: 'events_raw' })).resolves.toEqual({
      collection: 'events_raw',
      lagDays: 1,
      lastFailureAt: null,
      lastSuccessAt: '2026-03-18T00:30:00.000Z',
      lastEventDate: '2026-03-17',
      nextRunAt: '2026-03-18T02:00:00.000Z',
      pendingDates: ['2026-03-18'],
      recommendedAction: 'run_daily_rollup',
      schedulerEnabled: true,
      totalRawEvents: 4
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getRollupSchedulerStatus',
          envId: undefined,
          eventsCollection: 'events_raw',
          runCollection: 'analytics_rollup_runs_phase1'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('runs daily rollup execution through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          generatedAt: '2026-03-18T00:30:00.000Z',
          platformSnapshot: {
            activeBrands: 1,
            date: '2026-03-18',
            totalEvents: 6
          },
          rollupCount: 1,
          run: {
            brandId: 'brand_001',
            collection: 'events_raw_phase1',
            dateFrom: '2026-03-16',
            dateTo: '2026-03-16',
            finishedAt: '2026-03-18T00:30:00.000Z',
            forceRebuild: true,
            runCollection: 'analytics_rollup_runs_phase1',
            runId: 'rollup_20260318003000000_brand_001',
            startedAt: '2026-03-18T00:30:00.000Z',
            status: 'success'
          },
          snapshots: [
            { brandId: 'brand_001', date: '2026-03-16', totalEvents: 6 }
          ]
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(
      client.runDailyRollups({
        brandId: 'brand_001',
        dateFrom: '2026-03-16',
        dateTo: '2026-03-16',
        eventsCollection: 'events_raw_phase1',
        forceRebuild: true,
        platformSnapshotCollection: 'analytics_platform_snapshots_phase1',
        rollupCollection: 'events_daily_rollups_phase1'
      })
    ).resolves.toEqual({
      generatedAt: '2026-03-18T00:30:00.000Z',
      platformSnapshot: {
        activeBrands: 1,
        date: '2026-03-18',
        totalEvents: 6
      },
      rollupCount: 1,
      run: {
        brandId: 'brand_001',
        collection: 'events_raw_phase1',
        dateFrom: '2026-03-16',
        dateTo: '2026-03-16',
        finishedAt: '2026-03-18T00:30:00.000Z',
        forceRebuild: true,
        runCollection: 'analytics_rollup_runs_phase1',
        runId: 'rollup_20260318003000000_brand_001',
        startedAt: '2026-03-18T00:30:00.000Z',
        status: 'success'
      },
      snapshots: [
        { brandId: 'brand_001', date: '2026-03-16', totalEvents: 6 }
      ]
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'runDailyRollups',
          envId: undefined,
          eventsCollection: 'events_raw_phase1',
          brandId: 'brand_001',
          dateFrom: '2026-03-16',
          dateTo: '2026-03-16',
          forceRebuild: true,
          platformSnapshotCollection: 'analytics_platform_snapshots_phase1',
          rollupRunCollection: 'analytics_rollup_runs_phase1',
          rollupCollection: 'events_daily_rollups_phase1'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries gateway build info through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          buildId: '2026-03-16-phase1-parallel-slices',
          generatedAt: '2026-03-16T20:00:00.000Z',
          supportedActions: ['getRollupSchedulerStatus', 'runDailyRollups']
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(client.getBuildInfo()).resolves.toEqual({
      buildId: '2026-03-16-phase1-parallel-slices',
      generatedAt: '2026-03-16T20:00:00.000Z',
      supportedActions: ['getRollupSchedulerStatus', 'runDailyRollups']
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getBuildInfo'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })

  it('queries rollup history through the shared gateway client', async () => {
    const fetchImpl = vi.fn(async () => ({
      json: async () => ({
        data: {
          collection: 'analytics_rollup_runs_phase1',
          items: [
            {
              brandId: 'brand_001',
              finishedAt: '2026-03-18T00:30:00.000Z',
              runId: 'rollup_20260318003000000_brand_001',
              status: 'success'
            }
          ],
          limit: 5,
          total: 1
        },
        success: true
      }),
      ok: true
    }))
    const client = createCloudBaseRuntimeConfigGatewayClient({
      fetchImpl,
      token: null,
      url: 'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document'
    })

    await expect(
      client.getRollupHistory({
        brandId: 'brand_001',
        limit: 5
      })
    ).resolves.toEqual({
      collection: 'analytics_rollup_runs_phase1',
      items: [
        {
          brandId: 'brand_001',
          finishedAt: '2026-03-18T00:30:00.000Z',
          runId: 'rollup_20260318003000000_brand_001',
          status: 'success'
        }
      ],
      limit: 5,
      total: 1
    })

    expect(fetchImpl).toHaveBeenCalledWith(
      'https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document',
      {
        body: JSON.stringify({
          action: 'getRollupHistory',
          brandId: 'brand_001',
          envId: undefined,
          limit: 5,
          runCollection: 'analytics_rollup_runs_phase1'
        }),
        headers: {
          'Content-Type': 'application/json'
        },
        method: 'POST'
      }
    )
  })
})
