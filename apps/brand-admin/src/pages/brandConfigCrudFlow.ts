import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigClient,
  createRuntimeConfigCrudClient,
  createRuntimeConfigVersionsClient
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'
import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'
import { createDefaultRuntimeConfigRepository } from '../../../../services/cloud-functions/src/http/runtimeConfigRepository.js'
import { getPreviewBrandFixture } from './previewBrandFixtures'

type FixtureId = 'mountain-mist' | 'tidal-tea'

export const createBrandAdminCloudBaseEnv = (env: Record<string, string | undefined> = {}) =>
  Object.fromEntries(
    Object.entries({
      CLOUDBASE_API_TOKEN: env.VITE_CLOUDBASE_API_TOKEN ?? env.CLOUDBASE_API_TOKEN,
      CLOUDBASE_ENV_ID: env.VITE_CLOUDBASE_ENV_ID ?? env.CLOUDBASE_ENV_ID,
      CLOUDBASE_GATEWAY_BASE_URL:
        env.VITE_CLOUDBASE_GATEWAY_BASE_URL ?? env.CLOUDBASE_GATEWAY_BASE_URL,
      CLOUDBASE_HTTP_ACCESS_BASE_URL:
        env.VITE_CLOUDBASE_HTTP_ACCESS_BASE_URL ?? env.CLOUDBASE_HTTP_ACCESS_BASE_URL,
      CLOUDBASE_REGION: env.VITE_CLOUDBASE_REGION ?? env.CLOUDBASE_REGION,
      CLOUDBASE_RUNTIME_CONFIG_ENDPOINT:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT ?? env.CLOUDBASE_RUNTIME_CONFIG_ENDPOINT,
      CLOUDBASE_RUNTIME_CONFIG_TOKEN:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_TOKEN ?? env.CLOUDBASE_RUNTIME_CONFIG_TOKEN,
      CLOUDBASE_RUNTIME_CONFIG_URL:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_URL ?? env.CLOUDBASE_RUNTIME_CONFIG_URL,
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS ??
        env.CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS
    }).filter(([, value]) => value !== undefined && value !== '')
  ) as Record<string, string>

const createMutationRequestId = ({
  brandId,
  routeId,
  version
}: {
  brandId: string
  routeId: string
  version: number
}) => `req_${routeId}_${brandId}_${version}`

const createVersionsRequestId = ({ brandId }: { brandId: string }) => `req_versions_${brandId}`

const createVersionDocumentRequestId = ({
  brandId,
  sourceMode,
  version
}: {
  brandId: string
  sourceMode: string
  version: number
}) => `req_version_${sourceMode}_${brandId}_${version}`

export const createRuntimeConfigCrudRequestHandlers = ({
  env = createBrandAdminCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestRuntimeConfigMutation,
  requestRuntimeConfigVersions,
  requestPreviewRuntimeConfig
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestRuntimeConfigMutation?: (request: {
    body: {
      brand_id: string
      runtimeConfig?: Record<string, unknown>
      templateId?: string
      version: number
    }
    routeId: string
  }) => Promise<Record<string, unknown>>
  requestRuntimeConfigVersions?: (request: { brandId: string }) => Promise<Record<string, unknown>>
  requestPreviewRuntimeConfig?: (request: {
    params: {
      brandId: string
    }
    query: {
      preview: boolean
      sourceMode: string
      version: number
    }
    routeId: string
    tokenPayload?: Record<string, unknown>
  }) => Promise<Record<string, unknown>>
} = {}) => {
  const liveGatewayClient =
    requestRuntimeConfigMutation || requestRuntimeConfigVersions || requestPreviewRuntimeConfig
      ? {
          listVersions: requestRuntimeConfigVersions,
          getPreviewRuntimeConfig: requestPreviewRuntimeConfig,
          publishDraft: ({ brandId, version }: { brandId: string; version: number }) =>
            requestRuntimeConfigMutation?.({
              body: {
                brand_id: brandId,
                version
              },
              routeId: 'runtime-config.publish'
            }),
          rollbackPublished: ({ brandId, version }: { brandId: string; version: number }) =>
            requestRuntimeConfigMutation?.({
              body: {
                brand_id: brandId,
                version
              },
              routeId: 'runtime-config.rollback'
            }),
          saveDraft: ({
            brandId,
            runtimeConfig,
            templateId,
            version
          }: {
            brandId: string
            runtimeConfig: Record<string, unknown>
            templateId: string
            version: number
          }) =>
            requestRuntimeConfigMutation?.({
              body: {
                brand_id: brandId,
                runtimeConfig,
                templateId,
                version
              },
              routeId: 'runtime-config.save-draft'
            })
        }
      : createCloudBaseRuntimeConfigGatewayClientFromEnv({
          env,
          fetchImpl
        })

  if (liveGatewayClient) {
    return {
      requestMutation: async ({
        body,
        routeId
      }: {
        body: {
          brand_id: string
          runtimeConfig?: Record<string, unknown>
          templateId?: string
          version: number
        }
        routeId: string
      }) =>
        routeId === 'runtime-config.save-draft'
          ? liveGatewayClient.saveDraft?.({
              brandId: body.brand_id,
              runtimeConfig: body.runtimeConfig ?? {},
              templateId: body.templateId ?? '',
              version: body.version
            })
          : routeId === 'runtime-config.rollback'
            ? liveGatewayClient.rollbackPublished?.({
                brandId: body.brand_id,
                version: body.version
              })
            : liveGatewayClient.publishDraft?.({
                brandId: body.brand_id,
                version: body.version
              }),
      requestRollback: async ({ brandId, version }: { brandId: string; version: number }) =>
        liveGatewayClient.rollbackPublished?.({
          brandId,
          version
        }),
      requestVersions: async ({ brandId }: { brandId: string }) =>
        liveGatewayClient.listVersions?.({
          brandId
        }),
      requestVersionDocument: async ({
        brandId,
        sourceMode,
        tokenPayload,
        version
      }: {
        brandId: string
        sourceMode: string
        tokenPayload?: Record<string, unknown>
        version: number
      }) =>
        liveGatewayClient.getPreviewRuntimeConfig?.({
          params: {
            brandId
          },
          query: {
            preview: true,
            sourceMode,
            version
          },
          routeId: 'runtime-config.get',
          tokenPayload
        })
    }
  }

  return {
    requestMutation: async ({
      body,
      routeId
    }: {
      body: {
        brand_id: string
        runtimeConfig?: Record<string, unknown>
        templateId?: string
        version: number
      }
      routeId: string
    }) => {
      const envelope = await localHandleHttpRequest({
        body,
        requestId: createMutationRequestId({
          brandId: body.brand_id,
          routeId,
          version: body.version
        }),
        routeId
      })

      return envelope.data
    },
    requestRollback: async ({ brandId, version }: { brandId: string; version: number }) => {
      const envelope = await localHandleHttpRequest({
        body: {
          brand_id: brandId,
          version
        },
        requestId: createMutationRequestId({
          brandId,
          routeId: 'runtime-config.rollback',
          version
        }),
        routeId: 'runtime-config.rollback'
      })

      return envelope.data
    },
    requestVersions: async ({ brandId }: { brandId: string }) => {
      const envelope = await localHandleHttpRequest({
        params: {
          brandId
        },
        requestId: createVersionsRequestId({
          brandId
        }),
        routeId: 'runtime-config.versions'
      })

      return envelope.data
    },
    requestVersionDocument: async ({
      brandId,
      sourceMode,
      tokenPayload,
      version
    }: {
      brandId: string
      sourceMode: string
      tokenPayload?: Record<string, unknown>
      version: number
    }) =>
      localHandleHttpRequest({
        params: {
          brandId
        },
        query: {
          preview: true,
          sourceMode,
          version
        },
        requestId: createVersionDocumentRequestId({
          brandId,
          sourceMode,
          version
        }),
        routeId: 'runtime-config.get',
        tokenPayload
      }).then((envelope) => envelope)
  }
}

export const createBrandConfigDraftForm = ({
  aiName,
  aiWelcome,
  brandName,
  slogan,
  templateId,
  version
}: {
  aiName: string
  aiWelcome: string
  brandName: string
  slogan: string
  templateId: string
  version: number
}) => ({
  aiName,
  aiWelcome,
  brandName,
  slogan,
  templateId,
  version
})

const requestHandlers = createRuntimeConfigCrudRequestHandlers()

const runtimeConfigVersionsClient = createRuntimeConfigVersionsClient({
  requestRuntimeConfigVersions: async (request) => ({
    data: await requestHandlers.requestVersions({
      brandId: request.params.brandId
    }),
    requestId: createVersionsRequestId({
      brandId: request.params.brandId
    }),
    success: true
  })
})

const runtimeConfigCrudClient = createRuntimeConfigCrudClient({
  requestRuntimeConfigMutation: async (request) => ({
    data: await requestHandlers.requestMutation({
      body: request.body,
      routeId: request.routeId
    }),
    requestId: createMutationRequestId({
      brandId: request.body.brand_id,
      routeId: request.routeId,
      version: request.body.version
    }),
    success: true
  })
})

const previewRuntimeConfigClient = createPreviewRuntimeConfigClient({
  requestPreviewRuntimeConfig: async (request) =>
    requestHandlers.requestVersionDocument({
      brandId: request.params.brandId,
      sourceMode: request.query.sourceMode,
      tokenPayload: request.tokenPayload,
      version: request.query.version
    })
})

const historyRepository = createDefaultRuntimeConfigRepository()

export const loadBrandConfigVersionState = async ({ fixtureId }: { fixtureId: FixtureId }) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const { versions } = await runtimeConfigVersionsClient({
    brandId: fixture.brandId
  })

  return {
    brandId: fixture.brandId,
    brandName: fixture.brandName,
    nextDraftVersion: (versions.latestDraftVersion ?? 0) + 1,
    versions
  }
}

export const createBrandConfigDraftFromFixture = ({ fixtureId }: { fixtureId: FixtureId }) => {
  const fixture = getPreviewBrandFixture(fixtureId)

  return createBrandConfigDraftForm({
    aiName: fixture.aiName,
    aiWelcome: fixture.aiWelcome,
    brandName: fixture.brandName,
    slogan: fixture.slogan,
    templateId: fixture.templateId,
    version: fixture.draftVersion
  })
}

export const saveBrandConfigDraft = async ({
  fixtureId,
  form
}: {
  fixtureId: FixtureId
  form: ReturnType<typeof createBrandConfigDraftForm>
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const runtimeConfig = buildMockPreviewRuntimeConfig({
    aiName: form.aiName,
    aiWelcome: form.aiWelcome,
    brandName: form.brandName,
    slogan: form.slogan,
    templateId: form.templateId
  }).runtimeConfig

  const { result, requestId } = await runtimeConfigCrudClient.saveDraft({
    brandId: fixture.brandId,
    runtimeConfig,
    templateId: form.templateId,
    version: form.version
  })

  return {
    brandId: fixture.brandId,
    requestId,
    result
  }
}

export const publishBrandConfigDraft = async ({
  fixtureId,
  version
}: {
  fixtureId: FixtureId
  version: number
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const { result, requestId } = await runtimeConfigCrudClient.publish({
    brandId: fixture.brandId,
    version
  })

  return {
    brandId: fixture.brandId,
    requestId,
    result
  }
}

export const rollbackBrandConfigPublishedVersion = async ({
  fixtureId,
  requestRuntimeConfigMutation,
  version
}: {
  fixtureId: FixtureId
  requestRuntimeConfigMutation?: (request: {
    body: {
      brand_id: string
      version: number
    }
    routeId: string
  }) => Promise<Record<string, unknown>>
  version: number
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const handlers = createRuntimeConfigCrudRequestHandlers({
    requestRuntimeConfigMutation
  })

  const result = await handlers.requestRollback({
    brandId: fixture.brandId,
    version
  })

  return {
    brandId: fixture.brandId,
    requestId: createMutationRequestId({
      brandId: fixture.brandId,
      routeId: 'runtime-config.rollback',
      version
    }),
    result
  }
}

export const loadBrandConfigVersionIntoForm = async ({
  fixtureId,
  requestPreviewRuntimeConfig,
  sourceMode,
  version
}: {
  fixtureId: FixtureId
  requestPreviewRuntimeConfig?: (request: {
    params: {
      brandId: string
    }
    query: {
      preview: boolean
      sourceMode: string
      version: number
    }
    routeId: string
  }) => Promise<Record<string, unknown>>
  sourceMode: 'draft' | 'published'
  version: number
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const localDocument = !requestPreviewRuntimeConfig
    ? historyRepository.getDocument({
        brandId: fixture.brandId,
        sourceMode,
        version
      })
    : null
  const result = localDocument
    ? {
        request: {
          requestId: createVersionDocumentRequestId({
            brandId: fixture.brandId,
            sourceMode,
            version
          })
        },
        serviceResponse: {
          runtimeConfig: localDocument.runtimeConfig,
          templateId: localDocument.templateId
        }
      }
    : await (requestPreviewRuntimeConfig
        ? createPreviewRuntimeConfigClient({
            requestPreviewRuntimeConfig
          })
        : previewRuntimeConfigClient)({
        brandId: fixture.brandId,
        draftVersion: version,
        sourceMode,
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: fixture.brandId,
          role: 'brand_admin',
          sub: `brand_admin_${fixture.brandId}`
        }
      })

  return {
    form: createBrandConfigDraftForm({
      aiName: result.serviceResponse.runtimeConfig?.brand?.aiName ?? fixture.aiName,
      aiWelcome:
        result.serviceResponse.runtimeConfig?.brand?.aiWelcome ?? fixture.aiWelcome,
      brandName: result.serviceResponse.runtimeConfig?.brand?.name ?? fixture.brandName,
      slogan: result.serviceResponse.runtimeConfig?.brand?.slogan ?? fixture.slogan,
      templateId: result.serviceResponse.templateId ?? fixture.templateId,
      version
    }),
    requestId: result.request.requestId,
    sourceMode
  }
}
