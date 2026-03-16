import { createRequire } from 'node:module'
import { describe, expect, it } from 'vitest'

const require = createRequire(import.meta.url)
const {
  createGatewayActionHandler,
  createRuntimeConfigDocumentId
} = require('./handler.js')

const createInMemoryDatabase = (seedCollections = {}) => {
  const createDocumentStorageKey = (document = {}) =>
    document.documentId ??
    document._id ??
    (document.request_id && document.event
      ? `${document.request_id}_${document.event}_${document.user_id ?? 'anonymous'}`
      : undefined) ??
    (document.brand_id && document.event
      ? `${document.brand_id}_${document.event}_${document.user_id ?? 'anonymous'}_${document.timestamp ?? 'no_ts'}`
      : undefined) ??
    (document.brandId && document.templateId
      ? `${document.brandId}_${document.templateId}`
      : document.brandId)

  const collections = new Map(
    Object.entries({
      brand_runtime_configs: [],
      brand_template_grants: [],
      brands: [],
      ...seedCollections
    }).map(([collectionName, documents]) => [
      collectionName,
      new Map(
        documents.map((document) => [createDocumentStorageKey(document), document])
      )
    ])
  )

  const getCollection = (collectionName) => {
    if (!collections.has(collectionName)) {
      collections.set(collectionName, new Map())
    }

    return collections.get(collectionName)
  }

  return {
    collection: (collectionName) => ({
      doc: (documentId) => ({
        get: async () => ({
          data: getCollection(collectionName).get(documentId) ?? null
        }),
        set: async (document) => {
          getCollection(collectionName).set(documentId, {
            ...document,
            documentId
          })
          return {
            id: documentId
          }
        }
      }),
      where: ({ brandId, brand_id, templateId } = {}) => ({
        get: async () => ({
          data: [...getCollection(collectionName).values()].filter((document) => {
            if (brandId != null && document.brandId !== brandId) {
              return false
            }

            if (brand_id != null && document.brand_id !== brand_id) {
              return false
            }

            if (templateId != null && document.templateId !== templateId) {
              return false
            }

            return true
          })
        })
      })
    })
  }
}

describe('runtime-config gateway handler', () => {
  it('lists versions and saves then publishes drafts through the same collection', async () => {
    const db = createInMemoryDatabase({
      brand_runtime_configs: [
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
      ]
    })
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
            aiName: '山雾茶灵',
            aiWelcome: '欢迎来到山雾茶社。',
            name: '山雾茶社',
            slogan: '新保存的一版草稿'
          },
          modules: ['hero']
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

  it('persists raw event records into the events collection through collectEvents', async () => {
    const db = createInMemoryDatabase()
    const handler = createGatewayActionHandler({
      getDatabase: () => db
    })

    await expect(
      handler({
        action: 'collectEvents',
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
            event: 'quiz_complete',
            request_id: 'req_collect_1',
            timestamp: '2026-03-16T09:05:00Z',
            user_id: 'usr_1'
          }
        ]
      })
    ).resolves.toMatchObject({
      data: {
        accepted: 2,
        collection: 'events_raw',
        records: [
          expect.objectContaining({
            brand_id: 'brand_001',
            date: '2026-03-16',
            event: 'page_view',
            hour: 9
          }),
          expect.objectContaining({
            brand_id: 'brand_001',
            date: '2026-03-16',
            event: 'quiz_complete',
            hour: 9
          })
        ]
      },
      success: true
    })
  })

  it('queries brand overview metrics from the raw events collection', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          events_raw: [
            {
              brand_id: 'brand_001',
              event: 'page_view',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_001',
              event: 'page_view',
              user_id: 'usr_2'
            },
            {
              brand_id: 'brand_001',
              event: 'scan',
              user_id: 'usr_2'
            },
            {
              brand_id: 'brand_001',
              event: 'phone_bind',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_002',
              event: 'page_view',
              user_id: 'usr_9'
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'getBrandOverviewMetrics',
        brandId: 'brand_001',
        eventsCollection: 'events_raw'
      })
    ).resolves.toMatchObject({
      data: {
        brandId: 'brand_001',
        metrics: {
          phoneBindCount: 1,
          pv: 2,
          scanCount: 1,
          uv: 2
        },
        totalEvents: 4
      },
      success: true
    })
  })

  it('queries brand daily rollups from the raw events collection', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          events_raw: [
            {
              brand_id: 'brand_001',
              event: 'page_view',
              timestamp: '2026-03-15T09:00:00Z',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_001',
              event: 'scan',
              timestamp: '2026-03-15T09:30:00Z',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_001',
              event: 'ai_chat',
              timestamp: '2026-03-16T10:00:00Z',
              user_id: 'usr_2'
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'getBrandDailyRollups',
        brandId: 'brand_001',
        eventsCollection: 'events_raw',
        limit: 7
      })
    ).resolves.toMatchObject({
      data: {
        brandId: 'brand_001',
        limit: 7,
        rollups: [
          expect.objectContaining({
            brandId: 'brand_001',
            date: '2026-03-15',
            totalEvents: 2
          }),
          expect.objectContaining({
            brandId: 'brand_001',
            date: '2026-03-16',
            totalEvents: 1
          })
        ]
      },
      success: true
    })
  })

  it('queries platform overview metrics from the raw events collection', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          events_raw: [
            {
              brand_id: 'brand_001',
              event: 'page_view',
              timestamp: '2026-03-15T09:00:00Z',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_001',
              event: 'scan',
              timestamp: '2026-03-15T09:30:00Z',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_002',
              event: 'ai_chat',
              timestamp: '2026-03-16T10:00:00Z',
              user_id: 'usr_9'
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'getPlatformOverviewMetrics',
        eventsCollection: 'events_raw'
      })
    ).resolves.toMatchObject({
      data: {
        activeBrands: 2,
        metrics: expect.objectContaining({
          aiChatCount: 1,
          pv: 1,
          scanCount: 1,
          uv: 2
        }),
        totalEvents: 3
      },
      success: true
    })
  })

  it('rolls back a published version into the next published namespace', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          brand_runtime_configs: [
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
              runtimeConfig: {
                brand: {
                  name: '山雾茶社',
                  slogan: '松风入盏，茶气入山'
                }
              },
              sourceMode: 'published',
              templateId: 'classic-landing',
              version: 5
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'rollbackPublished',
        brandId: 'brand_001',
        version: 5
      })
    ).resolves.toMatchObject({
      data: {
        documentId: 'published_brand_001_v8',
        published: true,
        publishedVersion: 8,
        rolledBackFromVersion: 5,
        templateId: 'classic-landing'
      },
      success: true
    })
  })

  it('lists brand catalog summaries from runtime config documents', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          brands: [
            {
              brandId: 'brand_001',
              brandName: '山雾茶社',
              status: 'active',
              templateId: 'classic-landing'
            },
            {
              brandId: 'brand_002',
              brandName: '潮汐茶铺',
              status: 'active',
              templateId: 'coastal-story'
            }
          ],
          brand_runtime_configs: [
          {
            brandId: 'brand_001',
            documentId: 'draft_brand_001_v7',
            sourceMode: 'draft',
            templateId: 'classic-landing',
            version: 7
          },
          {
            brandId: 'brand_001',
            runtimeConfig: {
              brand: {
                name: '山雾茶社'
              }
            },
            documentId: 'published_brand_001_v5',
            sourceMode: 'published',
            templateId: 'classic-landing',
            version: 5
          },
          {
            brandId: 'brand_002',
            documentId: 'draft_brand_002_v3',
            sourceMode: 'draft',
            templateId: 'coastal-story',
            version: 3
          },
          {
            brandId: 'brand_002',
            documentId: 'published_brand_002_v2',
            runtimeConfig: {
              brand: {
                name: '潮汐茶铺'
              }
            },
            sourceMode: 'published',
            templateId: 'coastal-story',
            version: 2
          }
          ]
        })
    })

    await expect(
      handler({
        action: 'listBrands'
      })
    ).resolves.toEqual({
      data: {
        brands: [
          {
            brandId: 'brand_001',
            brandName: '山雾茶社',
            latestDraftVersion: 7,
            latestPublishedVersion: 5,
            status: 'active',
            templateId: 'classic-landing'
          },
          {
            brandId: 'brand_002',
            brandName: '潮汐茶铺',
            latestDraftVersion: 3,
            latestPublishedVersion: 2,
            status: 'active',
            templateId: 'coastal-story'
          }
        ],
        total: 2
      },
      success: true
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

  it('evaluates runtime config preflight items through the gateway action', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () => createInMemoryDatabase()
    })

    await expect(
      handler({
        action: 'evaluatePreflight',
        brandId: 'brand_001',
        runtimeConfig: {
          brand: {
            aiName: '',
            aiWelcome: '',
            name: '山雾茶社',
            slogan: '春山新芽，慢火出香'
          },
          modules: ['hero']
        },
        templateId: 'flash-sale'
      })
    ).resolves.toMatchObject({
      data: {
        blockingCount: 3,
        ready: false
      },
      success: true
    })
  })

  it('rejects publishing drafts when the template grant is not active', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          brand_runtime_configs: [
          {
            brandId: 'brand_001',
            documentId: 'draft_brand_001_v9',
            sourceMode: 'draft',
            templateId: 'flash-sale',
            version: 9
          }
          ]
        })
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

  it('publishes drafts without carrying the original _id into the new document', async () => {
    const draftDocumentId = 'draft_brand_001_v11'
    const writes = []
    const handler = createGatewayActionHandler({
      getDatabase: () => ({
        collection: () => ({
          doc: (documentId) => ({
            get: async () => ({
              data:
                documentId === draftDocumentId
                  ? {
                      _id: 'cloudbase_internal_id',
                      brandId: 'brand_001',
                      documentId,
                      runtimeConfig: {
                        brand: {
                          aiName: '山雾茶灵',
                          aiWelcome: '欢迎来到山雾茶社。',
                          name: '山雾茶社',
                          slogan: '允许模板发布'
                        },
                        modules: ['hero']
                      },
                      sourceMode: 'draft',
                      templateId: 'classic-landing',
                      version: 11
                    }
                  : null
            }),
            set: async (document) => {
              if ('_id' in document) {
                throw new Error('不能更新_id的值')
              }

              writes.push({
                document,
                documentId
              })

              return {
                id: documentId
              }
            }
          }),
          where: () => ({
            get: async () => ({
              data: []
            })
          })
        })
      })
    })

    await expect(
      handler({
        action: 'publishDraft',
        brandId: 'brand_001',
        version: 11
      })
    ).resolves.toEqual({
      data: {
        documentId: 'published_brand_001_v11',
        published: true,
        publishedVersion: 11,
        templateId: 'classic-landing'
      },
      success: true
    })

    expect(writes).toEqual([
      {
        document: {
          brandId: 'brand_001',
          documentId: 'published_brand_001_v11',
          publishedAt: expect.any(String),
          runtimeConfig: {
            brand: {
              aiName: '山雾茶灵',
              aiWelcome: '欢迎来到山雾茶社。',
              name: '山雾茶社',
              slogan: '允许模板发布'
            },
            modules: ['hero']
          },
          sourceMode: 'published',
          templateId: 'classic-landing',
          updatedAt: expect.any(String),
          version: 11
        },
        documentId: 'published_brand_001_v11'
      }
    ])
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

  it('lists template grants from the dedicated collection when available', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          brand_template_grants: [
            {
              brandId: 'brand_001',
              status: 'active',
              templateId: 'classic-landing',
              templateName: '经典品牌主页'
            },
            {
              brandId: 'brand_001',
              status: 'revoked',
              templateId: 'flash-sale',
              templateName: '快闪促销模板'
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'listTemplateGrants',
        brandId: 'brand_001'
      })
    ).resolves.toEqual({
      data: {
        brandId: 'brand_001',
        grants: [
          {
            brandId: 'brand_001',
            status: 'active',
            templateId: 'classic-landing',
            templateName: '经典品牌主页'
          },
          {
            brandId: 'brand_001',
            status: 'revoked',
            templateId: 'flash-sale',
            templateName: '快闪促销模板'
          }
        ],
        total: 2
      },
      success: true
    })
  })

  it('lists admin activity items from live runtime and template sources', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          brands: [
            {
              brandId: 'brand_001',
              brandName: '山雾茶社',
              status: 'active',
              templateId: 'classic-landing'
            }
          ],
          brand_runtime_configs: [
            {
              brandId: 'brand_001',
              documentId: 'draft_brand_001_v14',
              sourceMode: 'draft',
              templateId: 'classic-landing',
              version: 14
            },
            {
              brandId: 'brand_001',
              documentId: 'published_brand_001_v14',
              sourceMode: 'published',
              templateId: 'classic-landing',
              version: 14
            }
          ],
          brand_template_grants: [
            {
              brandId: 'brand_001',
              status: 'revoked',
              templateId: 'flash-sale',
              templateName: '快闪促销模板'
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'listAdminActivities',
        brandId: 'brand_001'
      })
    ).resolves.toMatchObject({
      data: {
        brandId: 'brand_001',
        items: expect.arrayContaining([
          expect.objectContaining({
            brandId: 'brand_001',
            title: '运行时配置已发布'
          }),
          expect.objectContaining({
            brandId: 'brand_001',
            title: '模板授权影响发布'
          })
        ])
      },
      success: true
    })
  })

  it('updates template grant status through the dedicated collection', async () => {
    const db = createInMemoryDatabase({
      brand_template_grants: [
        {
          brandId: 'brand_001',
          status: 'revoked',
          templateId: 'flash-sale',
          templateName: '快闪促销模板'
        }
      ]
    })
    const handler = createGatewayActionHandler({
      getDatabase: () => db
    })

    await expect(
      handler({
        action: 'updateTemplateGrantStatus',
        brandId: 'brand_001',
        status: 'active',
        templateId: 'flash-sale'
      })
    ).resolves.toMatchObject({
      data: {
        brandId: 'brand_001',
        grant: {
          status: 'active',
          templateId: 'flash-sale'
        },
        updated: true
      },
      success: true
    })

    await expect(
      handler({
        action: 'listTemplateGrants',
        brandId: 'brand_001'
      })
    ).resolves.toMatchObject({
      data: {
        grants: [
          {
            status: 'active',
            templateId: 'flash-sale'
          }
        ]
      },
      success: true
    })
  })

  it('queries rollup scheduler status from the raw events collection', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () =>
        createInMemoryDatabase({
          events_raw: [
            {
              brand_id: 'brand_001',
              event: 'page_view',
              timestamp: '2026-03-15T09:00:00Z',
              user_id: 'usr_1'
            },
            {
              brand_id: 'brand_001',
              event: 'scan',
              timestamp: '2026-03-17T09:30:00Z',
              user_id: 'usr_1'
            }
          ]
        })
    })

    await expect(
      handler({
        action: 'getRollupSchedulerStatus',
        eventsCollection: 'events_raw',
        now: '2026-03-18T00:30:00.000Z'
      })
    ).resolves.toMatchObject({
      data: {
        collection: 'events_raw',
        lagDays: 1,
        lastFailureAt: null,
        lastSuccessAt: null,
        lastEventDate: '2026-03-17',
        nextRunAt: '2026-03-18T02:00:00.000Z',
        pendingDates: ['2026-03-18'],
        recommendedAction: 'run_daily_rollup',
        schedulerEnabled: true,
        totalRawEvents: 2
      },
      success: true
    })
  })

  it('returns gateway build info for live deploy diagnostics', async () => {
    const handler = createGatewayActionHandler({
      getDatabase: () => createInMemoryDatabase()
    })

    await expect(
      handler({
        action: 'getBuildInfo',
        now: '2026-03-16T20:00:00.000Z'
      })
    ).resolves.toEqual({
      data: {
        buildId: '2026-03-16-phase1-parallel-slices',
        generatedAt: '2026-03-16T20:00:00.000Z',
        supportedActions: [
          'collectEvents',
          'getBrandDailyRollups',
          'getBrandOverviewMetrics',
          'getBrandTimeseriesMetrics',
          'getPlatformOverviewMetrics',
          'getRollupHistory',
          'getRollupSchedulerStatus',
          'runDailyRollups'
        ]
      },
      success: true
    })
  })

  it('runs daily rollups and persists snapshots into dedicated collections', async () => {
    const db = createInMemoryDatabase({
      events_raw: [
        {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-17T09:00:00Z',
          user_id: 'usr_1'
        },
        {
          brand_id: 'brand_001',
          event: 'scan',
          timestamp: '2026-03-17T09:30:00Z',
          user_id: 'usr_1'
        },
        {
          brand_id: 'brand_002',
          event: 'page_view',
          timestamp: '2026-03-17T10:00:00Z',
          user_id: 'usr_9'
        }
      ]
    })
    const handler = createGatewayActionHandler({
      getDatabase: () => db
    })

    await expect(
      handler({
        action: 'runDailyRollups',
        eventsCollection: 'events_raw',
        now: '2026-03-18T00:30:00.000Z',
        platformSnapshotCollection: 'analytics_platform_snapshots',
        rollupCollection: 'events_daily_rollups',
        rollupRunCollection: 'analytics_rollup_runs_phase1'
      })
    ).resolves.toMatchObject({
      data: {
        generatedAt: '2026-03-18T00:30:00.000Z',
        platformSnapshot: {
          activeBrands: 2,
          date: '2026-03-18',
          totalEvents: 3
        },
        run: {
          collection: 'events_raw',
          runCollection: 'analytics_rollup_runs_phase1',
          status: 'success'
        },
        rollupCount: 2,
        snapshots: [
          expect.objectContaining({
            brandId: 'brand_001',
            date: '2026-03-17',
            totalEvents: 2
          }),
          expect.objectContaining({
            brandId: 'brand_002',
            date: '2026-03-17',
            totalEvents: 1
          })
        ]
      },
      success: true
    })

    await expect(
      handler({
        action: 'getRollupHistory',
        limit: 5,
        rollupRunCollection: 'analytics_rollup_runs_phase1'
      })
    ).resolves.toMatchObject({
      data: {
        collection: 'analytics_rollup_runs_phase1',
        limit: 5,
        total: 1,
        items: [
          expect.objectContaining({
            collection: 'events_raw',
            status: 'success'
          })
        ]
      },
      success: true
    })
  })
})
