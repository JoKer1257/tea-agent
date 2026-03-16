import { describe, expect, it, vi } from 'vitest'

import {
  createBrandAdminCloudBaseEnv,
  createRuntimeConfigCrudRequestHandlers,
  createBrandConfigDraftFromFixture,
  loadBrandConfigVersionIntoForm,
  loadBrandConfigVersionState,
  rollbackBrandConfigPublishedVersion,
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
    draft.aiName = '山雾茶灵'
    draft.aiWelcome = '欢迎先聊聊你今天想喝什么茶。'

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

  it('normalizes Vite-style env vars for live CloudBase CRUD access', () => {
    expect(
      createBrandAdminCloudBaseEnv({
        VITE_CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
        VITE_CLOUDBASE_REGION: 'ap-shanghai',
        VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
      })
    ).toEqual({
      CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
      CLOUDBASE_REGION: 'ap-shanghai',
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
    })
  })

  it('prefers the live CloudBase gateway handlers when a live env is configured', async () => {
    const requestRuntimeConfigVersions = vi.fn(async () => ({
      brandId: 'brand_001',
      draftVersions: [9, 8],
      latestDraftVersion: 9,
      latestPublishedVersion: 8,
      publishedVersions: [8]
    }))
    const requestRuntimeConfigMutation = vi.fn(async ({ routeId }) =>
      routeId === 'runtime-config.save-draft'
        ? {
            draftVersion: 9,
            saved: true,
            templateId: 'classic-landing'
          }
        : {
            published: true,
            publishedVersion: 9,
            templateId: 'classic-landing'
          }
    )
    const localHandleHttpRequest = vi.fn()

    const handlers = createRuntimeConfigCrudRequestHandlers({
      env: {
        CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
        CLOUDBASE_REGION: 'ap-shanghai',
        CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
      },
      localHandleHttpRequest,
      requestRuntimeConfigMutation,
      requestRuntimeConfigVersions
    })

    await expect(handlers.requestVersions({ brandId: 'brand_001' })).resolves.toEqual({
      brandId: 'brand_001',
      draftVersions: [9, 8],
      latestDraftVersion: 9,
      latestPublishedVersion: 8,
      publishedVersions: [8]
    })
    await expect(
      handlers.requestMutation({
        body: {
          brand_id: 'brand_001',
          templateId: 'classic-landing',
          version: 9
        },
        routeId: 'runtime-config.save-draft'
      })
    ).resolves.toEqual({
      draftVersion: 9,
      saved: true,
      templateId: 'classic-landing'
    })

    expect(localHandleHttpRequest).not.toHaveBeenCalled()
  })

  it('rolls back a published version through the shared runtime-config contract', async () => {
    const requestRuntimeConfigMutation = vi.fn(async ({ routeId }) =>
      routeId === 'runtime-config.rollback'
        ? {
            published: true,
            publishedVersion: 15,
            rolledBackFromVersion: 14,
            templateId: 'classic-landing'
          }
        : null
    )

    await expect(
      rollbackBrandConfigPublishedVersion({
        fixtureId: 'mountain-mist',
        requestRuntimeConfigMutation,
        version: 14
      })
    ).resolves.toMatchObject({
      brandId: 'brand_001',
      result: {
        published: true,
        publishedVersion: 15,
        rolledBackFromVersion: 14
      }
    })
  })

  it('loads a historical runtime-config version into the editor form contract', async () => {
    await expect(
      loadBrandConfigVersionIntoForm({
        fixtureId: 'mountain-mist',
        requestPreviewRuntimeConfig: async () => ({
          data: {
            runtimeConfig: {
              brand: {
                aiName: '山雾茶灵',
                aiWelcome: '欢迎回到山雾茶社',
                name: '山雾茶社',
                slogan: '回填历史发布版本'
              }
            },
            templateId: 'classic-landing'
          },
          meta: {
            telemetry: {
              durationMs: 12
            }
          },
          requestId: 'req_version_load',
          routeId: 'runtime-config.get',
          success: true
        }),
        sourceMode: 'published',
        version: 5
      })
    ).resolves.toEqual({
      form: {
        aiName: '山雾茶灵',
        aiWelcome: '欢迎回到山雾茶社',
        brandName: '山雾茶社',
        slogan: '回填历史发布版本',
        templateId: 'classic-landing',
        version: 5
      },
      requestId: 'req_version_load',
      sourceMode: 'published'
    })
  })
})
