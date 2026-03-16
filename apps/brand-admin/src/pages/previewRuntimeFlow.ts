import { createBrandConfigPreviewModel } from './brandConfigPreviewModel'
import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigClient,
  createPreviewRuntimeConfigQuery,
  createRuntimeConfigVersionsClient,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'
import {
  createBrandMemberTokenPayload,
  createConsumerTokenPayload,
  createSuperAdminTokenPayload
} from '../../../../src/core/auth/tokenPayload.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'
import { getPreviewBrandFixture } from './previewBrandFixtures'

interface PreviewRuntimeFlowInput {
  brandId: string
  brandName: string
  draftVersion: number
  slogan: string
  templateId: string
}

export type PreviewDemoActorMode =
  | 'brand_owner'
  | 'other_brand_member'
  | 'super_admin'
  | 'consumer'

export type PreviewDataSourceMode = 'runtime' | 'fixture'
export type PreviewRuntimeSourceMode = 'draft' | 'published'

interface PreviewProviderStatus {
  collection?: string
  documentId?: string
  envId?: string
  provider: string
  sourceLabel: string
  sourceMode: string
}

const createPreviewProviderSourceLabel = (sourceMode: string) => {
  if (sourceMode === 'fixture') {
    return '本地示例数据'
  }

  if (sourceMode === 'published') {
    return '已发布配置'
  }

  return '草稿预览'
}

const normalizePreviewProviderStatus = ({
  request,
  runtimeSourceMode,
  serviceResponse
}: {
  request: {
    source: string
  }
  runtimeSourceMode?: PreviewRuntimeSourceMode
  serviceResponse: {
    providerMeta?: {
      collection?: string
      documentId?: string
      envId?: string
      provider?: string
      sourceMode?: string
    }
    sourceMode?: string
  }
}): PreviewProviderStatus => {
  const sourceMode =
    serviceResponse.sourceMode ??
    serviceResponse.providerMeta?.sourceMode ??
    runtimeSourceMode ??
    (request.source === 'fixture-seed' ? 'fixture' : 'draft')

  return {
    collection: serviceResponse.providerMeta?.collection,
    documentId: serviceResponse.providerMeta?.documentId,
    envId: serviceResponse.providerMeta?.envId,
    provider:
      serviceResponse.providerMeta?.provider ??
      (request.source === 'fixture-seed' ? 'fixture-seed' : request.source),
    sourceLabel: createPreviewProviderSourceLabel(sourceMode),
    sourceMode
  }
}

export const createBrandConfigPreviewPageProps = ({
  brandId,
  brandName,
  draftVersion,
  slogan,
  templateId
}: PreviewRuntimeFlowInput) => {
  const mockPayload = buildMockPreviewRuntimeConfig({
    brandName,
    slogan,
    templateId
  })

  const serviceResponse = createPreviewRuntimeConfigServiceResponse({
    draftVersion,
    runtimeConfig: mockPayload.runtimeConfig,
    templateId: mockPayload.templateId
  })

  return {
    preview: createBrandConfigPreviewModel(serviceResponse)
  }
}

export const createPreviewDemoActorTokenPayload = ({
  actorMode,
  fixtureBrandId
}: {
  actorMode: PreviewDemoActorMode
  fixtureBrandId: string
}) => {
  if (actorMode === 'super_admin') {
    return createSuperAdminTokenPayload({
      mfaVerified: true,
      subject: 'super_admin_demo'
    })
  }

  if (actorMode === 'consumer') {
    return createConsumerTokenPayload({
      brandId: fixtureBrandId,
      openid: `openid_${fixtureBrandId}`,
      subject: `consumer_${fixtureBrandId}`,
      unionid: `unionid_${fixtureBrandId}`
    })
  }

  return createBrandMemberTokenPayload({
    brandId:
      actorMode === 'other_brand_member'
        ? `brand_shadow_${fixtureBrandId.slice('brand_'.length)}`
        : fixtureBrandId,
    email: `${actorMode}@tea-agent.local`,
    role: 'brand_admin',
    subject: `${actorMode}_${fixtureBrandId}`
  })
}

export const createPreviewDemoActorOptions = () => [
  {
    label: '品牌管理员（当前品牌）',
    value: 'brand_owner'
  },
  {
    label: '品牌管理员（其他品牌）',
    value: 'other_brand_member'
  },
  {
    label: '超级管理员',
    value: 'super_admin'
  },
  {
    label: '消费者',
    value: 'consumer'
  }
] as const

export const createPreviewDataSourceOptions = () => [
  {
    label: 'Runtime Client',
    value: 'runtime'
  },
  {
    label: 'Fixture Seed',
    value: 'fixture'
  }
] as const

export const createPreviewRuntimeSourceOptions = () => [
  {
    label: '草稿预览',
    value: 'draft'
  },
  {
    label: '已发布配置',
    value: 'published'
  }
] as const

const previewRuntimeServiceClient = createPreviewRuntimeConfigClient({
  requestPreviewRuntimeConfig: async (request) =>
    handleHttpRequest({
      ...request,
      durationMs: 18,
      requestId: `req_preview_${request.params.brandId}`
    })
})

const previewRuntimeVersionsClient = createRuntimeConfigVersionsClient({
  requestRuntimeConfigVersions: async (request) =>
    handleHttpRequest({
      ...request,
      requestId: `req_preview_versions_${request.params.brandId}`
    })
})

export const loadPreviewRuntimeVersionState = async ({
  fixtureId
}: {
  fixtureId: 'mountain-mist' | 'tidal-tea'
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const { versions } = await previewRuntimeVersionsClient({
    brandId: fixture.brandId
  })

  return versions
}

const createFixturePreviewRuntimeLoader = async ({
  fixtureId
}: {
  fixtureId: 'mountain-mist' | 'tidal-tea'
  actorMode?: PreviewDemoActorMode
  responseMode?: 'success' | 'failure' | 'forbidden'
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const mockPayload = buildMockPreviewRuntimeConfig({
    brandName: fixture.brandName,
    slogan: fixture.slogan,
    templateId: fixture.templateId
  })

  return {
    request: {
      ...createPreviewRuntimeConfigQuery({
        brandId: fixture.brandId,
        draftVersion: fixture.draftVersion,
        sourceMode: 'fixture'
      }),
      draftVersion: String(fixture.draftVersion),
      latencyMs: 0,
      requestId: `fixture_${fixture.brandId}_${fixture.draftVersion}`,
      source: 'fixture-seed'
    },
    serviceResponse: {
      ...createPreviewRuntimeConfigServiceResponse({
        draftVersion: fixture.draftVersion,
        runtimeConfig: mockPayload.runtimeConfig,
        templateId: mockPayload.templateId
      }),
      providerMeta: {
        provider: 'fixture-seed',
        sourceMode: 'fixture'
      },
      sourceMode: 'fixture'
    }
  }
}

const createDemoPreviewRuntimeApiLoader = async ({
  fixtureId,
  actorMode = 'brand_owner',
  dataSourceMode = 'runtime',
  runtimeSourceMode = 'draft',
  responseMode = 'success',
  selectedVersion
}: {
  fixtureId: 'mountain-mist' | 'tidal-tea'
  actorMode?: PreviewDemoActorMode
  dataSourceMode?: PreviewDataSourceMode
  runtimeSourceMode?: PreviewRuntimeSourceMode
  responseMode?: 'success' | 'failure' | 'forbidden'
  selectedVersion?: number
}) => {
  if (responseMode === 'failure') {
    throw {
      code: 'preview_fetch_failed',
      hint: '切回成功后可重试示例请求',
      message: '模拟接口异常',
      status: 500
    }
  }

  if (responseMode === 'missing') {
    throw {
      code: 'runtime_config_not_found',
      hint: '请先发布该品牌的运行时配置后再查看发布态预览',
      message: '未找到该品牌的已发布运行时配置',
      status: 404
    }
  }

  const fixture = getPreviewBrandFixture(fixtureId)

  if (dataSourceMode === 'fixture') {
    return createFixturePreviewRuntimeLoader({
      fixtureId,
      actorMode,
      responseMode
    })
  }

  return previewRuntimeServiceClient({
    brandId: fixture.brandId,
    draftVersion: selectedVersion ?? fixture.draftVersion,
    sourceMode: runtimeSourceMode,
    tokenPayload: createPreviewDemoActorTokenPayload({
      actorMode: responseMode === 'forbidden' ? 'consumer' : actorMode,
      fixtureBrandId: fixture.brandId
    })
  })
}

export const createPreviewRuntimeApiLoader =
  ({
    loadPreviewRuntimeConfig = createDemoPreviewRuntimeApiLoader
  }: {
    loadPreviewRuntimeConfig?: (input: {
      brandId: string
      draftVersion: number
      fixtureId: 'mountain-mist' | 'tidal-tea'
      actorMode?: PreviewDemoActorMode
      dataSourceMode?: PreviewDataSourceMode
      runtimeSourceMode?: PreviewRuntimeSourceMode
      responseMode?: 'success' | 'failure' | 'forbidden' | 'missing'
      selectedVersion?: number
    }) => Promise<{
      request: {
        draftVersion?: string
        latencyMs: number
        path: string
        query: Record<string, string>
        requestId?: string
        source: string
      }
      serviceResponse: {
        draftVersion: number
        providerMeta?: {
          collection?: string
          documentId?: string
          envId?: string
          provider?: string
          sourceMode?: string
        }
        runtimeConfig: {
          brand?: {
            name?: string
            slogan?: string
          }
          modules?: string[]
          themeVars?: Record<string, string>
        }
        sourceMode?: string
        templateId: string
      }
    }>
  } = {}) =>
  async ({
    fixtureId,
    actorMode = 'brand_owner',
    dataSourceMode = 'runtime',
    runtimeSourceMode = 'draft',
    responseMode = 'success',
    selectedVersion
  }: {
    fixtureId: 'mountain-mist' | 'tidal-tea'
    actorMode?: PreviewDemoActorMode
    dataSourceMode?: PreviewDataSourceMode
    runtimeSourceMode?: PreviewRuntimeSourceMode
    responseMode?: 'success' | 'failure' | 'forbidden' | 'missing'
    selectedVersion?: number
  }) => {
    const fixture = getPreviewBrandFixture(fixtureId)
    const { request, serviceResponse } = await loadPreviewRuntimeConfig({
      brandId: fixture.brandId,
      draftVersion: fixture.draftVersion,
      fixtureId,
      actorMode,
      dataSourceMode,
      runtimeSourceMode,
      responseMode,
      selectedVersion
    })

    if (runtimeSourceMode && request.source !== 'fixture-seed') {
      request.query.sourceMode = runtimeSourceMode
    }

    return {
      provider: normalizePreviewProviderStatus({
        request,
        runtimeSourceMode,
        serviceResponse
      }),
      preview: createBrandConfigPreviewModel(serviceResponse),
      request
    }
  }

export const loadBrandConfigPreviewPageProps = createPreviewRuntimeApiLoader()
