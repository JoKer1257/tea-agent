import { describe, expect, it } from 'vitest'

import { createHttpRouteRegistry } from '../routeRegistry.js'

describe('http route registry', () => {
  it('binds event routes to collect handlers', async () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toEqual(
      expect.arrayContaining(['events.collect', 'events.collect-batch'])
    )

    await expect(
      registry['events.collect']({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).resolves.toEqual({
      accepted: 1,
      requestId: 'req_1',
      status: 'accepted'
    })

    await expect(
      registry['events.collect-batch']({
        body: {
          events: [
            {
              event: 'page_view',
              timestamp: '2026-03-15T10:00:00Z'
            },
            {
              event: 'quiz_start',
              timestamp: '2026-03-15T10:00:05Z'
            }
          ]
        },
        now: '2026-03-15T10:00:10Z',
        requestId: 'req_batch_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).resolves.toEqual({
      accepted: 2,
      requestId: 'req_batch_1',
      status: 'accepted'
    })
  })

  it('rejects invalid collect events through the same backend contract', async () => {
    const registry = createHttpRouteRegistry()

    await expect(
      registry['events.collect']({
        body: {
          brand_id: 'brand_001',
          event: 'gift_shop_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_invalid',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).rejects.toMatchObject({
      code: 'unsupported_event',
      status: 422
    })

    await expect(
      registry['events.collect-batch']({
        body: {
          brand_id: 'brand_001',
          events: new Array(21).fill({
            event: 'page_view',
            timestamp: '2026-03-15T10:00:00Z'
          })
        },
        now: '2026-03-15T10:00:10Z',
        requestId: 'req_batch_invalid',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).rejects.toMatchObject({
      code: 'batch_limit_exceeded',
      status: 422
    })
  })

  it('binds runtime config preview requests to a stable preview response', async () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('runtime-config.get')

    expect(
      await registry['runtime-config.get']({
        params: {
          brandId: 'brand_001'
        },
        query: {
          preview: true,
          version: 7
        },
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).toEqual({
      draftVersion: 7,
      providerMeta: undefined,
      runtimeConfig: {
        brand: {
          name: '山雾茶社',
          slogan: '春山新芽，慢火出香'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      sourceMode: 'draft',
      templateId: 'classic-landing'
    })
  })

  it('lists runtime config versions through the repository contract', () => {
    const registry = createHttpRouteRegistry()

    expect(
      registry['runtime-config.versions']({
        params: {
          brandId: 'brand_001'
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      draftVersions: [7, 6],
      latestDraftVersion: 7,
      latestPublishedVersion: 5,
      publishedVersions: [5]
    })
  })

  it('lists brands through the brand catalog contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('brands.list')
    expect(
      registry['brands.list']({
        query: {}
      })
    ).toEqual({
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
    })
  })

  it('updates a brand status through the brand catalog contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('brands.update-status')
    expect(
      registry['brands.update-status']({
        body: {
          brand_id: 'brand_001',
          status: 'suspended'
        }
      })
    ).toEqual({
      brand: {
        brandId: 'brand_001',
        brandName: '山雾茶社',
        latestDraftVersion: 7,
        latestPublishedVersion: 5,
        status: 'suspended',
        templateId: 'classic-landing'
      },
      updated: true
    })
  })

  it('queries brand overview metrics through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.brand-overview')
    expect(
      registry['analytics.brand-overview']({
        query: {
          brandId: 'brand_001'
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      metrics: {
        aiChatCount: 1,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 1,
        pv: 2,
        quizCompleteCount: 1,
        scanCount: 1,
        uv: 2
      },
      totalEvents: 6
    })
  })

  it('queries brand daily rollups through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.brand-daily-rollups')
    expect(
      registry['analytics.brand-daily-rollups']({
        query: {
          brandId: 'brand_001',
          limit: 7
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      limit: 7,
      rollups: [
        {
          brandId: 'brand_001',
          date: '2026-03-16',
          metrics: {
            aiChatCount: 1,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 1,
            pv: 2,
            quizCompleteCount: 1,
            scanCount: 1,
            uv: 2
          },
          totalEvents: 6
        }
      ]
    })
  })

  it('queries the rollup scheduler status through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.rollup-status')
    expect(registry['analytics.rollup-status']()).toEqual({
      collection: 'events_raw',
      lagDays: 0,
      lastFailureAt: null,
      lastSuccessAt: null,
      lastEventDate: '2026-03-16',
      nextRunAt: '2026-03-17T02:00:00.000Z',
      pendingDates: [],
      recommendedAction: 'idle',
      schedulerEnabled: true,
      totalRawEvents: 7
    })
  })

  it('queries rollup history through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.rollup-history')
    expect(
      registry['analytics.rollup-history']({
        query: {
          brandId: 'brand_001',
          limit: 5
        }
      })
    ).toEqual({
      items: [],
      limit: 5,
      total: 0
    })
  })

  it('runs daily rollup execution through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.rollup-run')
    expect(
      registry['analytics.rollup-run']({
        query: {
          brandId: 'brand_001',
          dateFrom: '2026-03-16',
          dateTo: '2026-03-16',
          forceRebuild: true,
          now: '2026-03-18T00:30:00.000Z'
        }
      })
    ).toEqual({
      generatedAt: '2026-03-18T00:30:00.000Z',
      platformSnapshot: {
        activeBrands: 1,
        date: '2026-03-18',
        metrics: {
          aiChatCount: 1,
          couponUseCount: 0,
          lotteryDrawCount: 0,
          phoneBindCount: 1,
          pv: 2,
          quizCompleteCount: 1,
          scanCount: 1,
          uv: 2
        },
        topBrands: [
          { brandId: 'brand_001', latestDate: '2026-03-16', totalEvents: 6 }
        ],
        totalEvents: 6
      },
      run: {
        brandId: 'brand_001',
        collection: 'events_raw',
        dateFrom: '2026-03-16',
        dateTo: '2026-03-16',
        finishedAt: '2026-03-18T00:30:00.000Z',
        forceRebuild: true,
        runId: 'rollup_20260318003000000_brand_001',
        startedAt: '2026-03-18T00:30:00.000Z',
        status: 'success'
      },
      rollupCount: 1,
      snapshots: [
        expect.objectContaining({
          brandId: 'brand_001',
          date: '2026-03-16',
          totalEvents: 6
        })
      ]
    })
  })

  it('queries brand timeseries metrics through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.brand-timeseries')
    expect(
      registry['analytics.brand-timeseries']({
        query: {
          brandId: 'brand_001',
          granularity: 'hour',
          limit: 6
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      granularity: 'hour',
      limit: 6,
      series: [
        {
          bucket: '2026-03-16T09:00:00Z',
          label: '09:00',
          metrics: {
            aiChatCount: 1,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 1,
            pv: 2,
            quizCompleteCount: 1,
            scanCount: 1,
            uv: 2
          },
          totalEvents: 6
        }
      ]
    })
  })

  it('queries the platform overview through the analytics contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('analytics.platform-overview')
    expect(registry['analytics.platform-overview']()).toEqual({
      activeBrands: 2,
      metrics: {
        aiChatCount: 1,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 1,
        pv: 3,
        quizCompleteCount: 1,
        scanCount: 1,
        uv: 3
      },
      topBrands: [
        { brandId: 'brand_001', latestDate: '2026-03-16', totalEvents: 6 },
        { brandId: 'brand_002', latestDate: '2026-03-16', totalEvents: 1 }
      ],
      totalEvents: 7
    })
  })

  it('lists template grants through the template authorization contract', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('template-grants.list')
    expect(
      registry['template-grants.list']({
        query: {
          brandId: 'brand_001'
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      grants: [
        {
          status: 'active',
          templateId: 'classic-landing',
          templateName: '经典品牌主页'
        },
        {
          status: 'active',
          templateId: 'mountain-story',
          templateName: '山野故事模板'
        },
        {
          status: 'revoked',
          templateId: 'flash-sale',
          templateName: '快闪促销模板'
        }
      ],
      total: 3
    })
  })

  it('lists admin activity items through a dedicated backend route', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('admin-activity.list')
    expect(
      registry['admin-activity.list']({
        query: {
          brandId: 'brand_001'
        }
      })
    ).toEqual({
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
    })
  })

  it('evaluates runtime config preflight items through a dedicated route', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('runtime-config.preflight')
    expect(
      registry['runtime-config.preflight']({
        body: {
          brand_id: 'brand_001',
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
        }
      })
    ).toMatchObject({
      blockingCount: 3,
      ready: false
    })
  })

  it('updates template grant status through the template authorization contract', () => {
    const registry = createHttpRouteRegistry()

    expect(
      registry['template-grants.update-status']({
        body: {
          brand_id: 'brand_001',
          status: 'active',
          templateId: 'flash-sale'
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      grant: {
        status: 'active',
        templateId: 'flash-sale',
        templateName: '快闪促销模板'
      },
      updated: true
    })

    expect(
      registry['template-grants.list']({
        query: {
          brandId: 'brand_001'
        }
      })
    ).toEqual({
      brandId: 'brand_001',
      grants: [
        {
          status: 'active',
          templateId: 'classic-landing',
          templateName: '经典品牌主页'
        },
        {
          status: 'active',
          templateId: 'mountain-story',
          templateName: '山野故事模板'
        },
        {
          status: 'active',
          templateId: 'flash-sale',
          templateName: '快闪促销模板'
        }
      ],
      total: 3
    })
  })

  it('saves and publishes draft runtime configs through repository-backed handlers', () => {
    const registry = createHttpRouteRegistry({
      templateGrantRepository: {
        listTemplateGrants: () => ({
          brandId: 'brand_003',
          grants: [
            {
              status: 'active',
              templateId: 'phase1-template',
              templateName: 'Phase 1 联调模板'
            }
          ],
          total: 1
        })
      }
    })

    expect(
      registry['runtime-config.save-draft']({
        body: {
          brand_id: 'brand_003',
          runtimeConfig: {
            brand: {
              aiName: '联调茶灵',
              aiWelcome: '欢迎来到联调品牌后台。',
              name: '新联调品牌',
              slogan: '保存草稿用于发布'
            },
            modules: ['hero'],
            themeVars: {
              '--brand-accent': '#3b6857'
            }
          },
          templateId: 'phase1-template',
          version: 4
        }
      })
    ).toEqual({
      draftVersion: 4,
      providerMeta: {
        documentId: 'draft_brand_003_v4',
        provider: 'runtime-config-repository',
        sourceMode: 'draft'
      },
      saved: true,
      templateId: 'phase1-template'
    })

    expect(
      registry['runtime-config.publish']({
        body: {
          brand_id: 'brand_003',
          version: 4
        }
      })
    ).toEqual({
      providerMeta: {
        documentId: 'published_brand_003_v4',
        provider: 'runtime-config-repository',
        sourceMode: 'published'
      },
      publishedVersion: 4,
      published: true,
      templateId: 'phase1-template'
    })
  })

  it('rolls back a published runtime config through repository-backed handlers', () => {
    const registry = createHttpRouteRegistry({
      templateGrantRepository: {
        listTemplateGrants: () => ({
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
      }
    })

    expect(
      registry['runtime-config.rollback']({
        body: {
          brand_id: 'brand_001',
          version: 5
        }
      })
    ).toEqual({
      providerMeta: {
        documentId: 'published_brand_001_v8',
        provider: 'runtime-config-repository',
        sourceMode: 'published'
      },
      published: true,
      publishedVersion: 8,
      rolledBackFromVersion: 5,
      templateId: 'classic-landing'
    })
  })

  it('rejects saving a draft when the template grant is not active', () => {
    const registry = createHttpRouteRegistry()

    expect(() =>
      registry['runtime-config.save-draft']({
        body: {
          brand_id: 'brand_001',
          runtimeConfig: {
            brand: {
              name: '山雾茶社',
              slogan: '试图保存未授权模板'
            }
          },
          templateId: 'flash-sale',
          version: 9
        }
      })
    ).toThrowErrorMatchingInlineSnapshot(`
      {
        "code": "template_grant_forbidden",
        "hint": "请先在模板授权中启用对应模板后再保存或发布配置",
        "message": "当前品牌未授权使用该模板",
        "status": 403,
      }
    `)
  })

  it('rejects publishing a draft when its template grant is not active', () => {
    const registry = createHttpRouteRegistry({
      repository: {
        getDocument: ({ brandId, sourceMode, version }) =>
          brandId === 'brand_001' && sourceMode === 'draft' && version === 9
            ? {
                brandId,
                documentId: 'draft_brand_001_v9',
                sourceMode,
                templateId: 'flash-sale',
                version
              }
            : null,
        listVersions: () => ({
          brandId: 'brand_001',
          draftVersions: [9],
          latestDraftVersion: 9,
          latestPublishedVersion: 5,
          publishedVersions: [5]
        }),
        publishDraft: ({ brandId, version }) => ({
          brandId,
          documentId: `published_${brandId}_v${version}`,
          sourceMode: 'published',
          templateId: 'flash-sale',
          version
        }),
        saveDraft: () => null
      }
    })

    expect(() =>
      registry['runtime-config.publish']({
        body: {
          brand_id: 'brand_001',
          version: 9
        }
      })
    ).toThrowErrorMatchingInlineSnapshot(`
      {
        "code": "template_grant_forbidden",
        "hint": "请先在模板授权中启用对应模板后再保存或发布配置",
        "message": "当前品牌未授权使用该模板",
        "status": 403,
      }
    `)
  })

  it('routes published source mode requests through the runtime provider', async () => {
    const providerCalls = []
    const registry = createHttpRouteRegistry({
      loadPreviewRuntimeConfig: async (input) => {
        providerCalls.push(input)

        return {
          draftVersion: input.draftVersion,
          providerMeta: {
            provider: 'cloudbase-adapter-skeleton',
            sourceMode: input.sourceMode
          },
          runtimeConfig: {
            brand: {
              name: '已发布品牌',
              slogan: '发布态配置'
            },
            modules: ['hero'],
            themeVars: {
              '--brand-accent': '#123456'
            }
          },
          sourceMode: input.sourceMode,
          templateId: 'published-template'
        }
      }
    })

    expect(
      await registry['runtime-config.get']({
        params: {
          brandId: 'brand_001'
        },
        query: {
          preview: true,
          sourceMode: 'published',
          version: 7
        },
        tokenPayload: {
          actor_type: 'super_admin',
          role: 'super_admin',
          sub: 'super_001'
        }
      })
    ).toEqual({
      draftVersion: 7,
      providerMeta: {
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: 'published'
      },
      runtimeConfig: {
        brand: {
          name: '已发布品牌',
          slogan: '发布态配置'
        },
        modules: ['hero'],
        themeVars: {
          '--brand-accent': '#123456'
        }
      },
      sourceMode: 'published',
      templateId: 'published-template'
    })

    expect(providerCalls).toEqual([
      {
        brandId: 'brand_001',
        draftVersion: 7,
        preview: true,
        sourceMode: 'published'
      }
    ])
  })

  it('rejects preview requests when the brand member belongs to another brand', async () => {
    const registry = createHttpRouteRegistry()

    await expect(
      registry['runtime-config.get']({
        params: {
          brandId: 'brand_002'
        },
        query: {
          preview: true,
          version: 7
        },
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).rejects.toMatchObject({
      code: 'preview_forbidden',
      hint: '请切换品牌身份或联系管理员开通预览权限',
      message: '当前账号没有预览该品牌配置的权限',
      status: 403
    })
  })

  it('uses an injected runtime config provider for preview responses', async () => {
    const providerCalls = []
    const registry = createHttpRouteRegistry({
      loadPreviewRuntimeConfig: async (input) => {
        providerCalls.push(input)

        return {
          draftVersion: input.draftVersion,
          runtimeConfig: {
            brand: {
              name: '注入式品牌',
              slogan: '通过 provider 提供'
            },
            modules: ['hero', 'story-strip'],
            themeVars: {
              '--brand-accent': '#123456'
            }
          },
          templateId: 'provider-template'
        }
      }
    })

    expect(
      await registry['runtime-config.get']({
        params: {
          brandId: 'brand_009'
        },
        query: {
          preview: true,
          version: 12
        },
        tokenPayload: {
          actor_type: 'super_admin',
          role: 'super_admin',
          sub: 'super_001'
        }
      })
    ).toEqual({
      draftVersion: 12,
      providerMeta: undefined,
      runtimeConfig: {
        brand: {
          name: '注入式品牌',
          slogan: '通过 provider 提供'
        },
        modules: ['hero', 'story-strip'],
        themeVars: {
          '--brand-accent': '#123456'
        }
      },
      sourceMode: 'draft',
      templateId: 'provider-template'
    })

    expect(providerCalls).toEqual([
      {
        brandId: 'brand_009',
        draftVersion: 12,
        preview: true,
        sourceMode: 'draft'
      }
    ])
  })
})
