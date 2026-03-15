import { createBrandConfigPreviewModel } from './brandConfigPreviewModel'
import {
  createPreviewRuntimeConfigQuery,
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'
import { getPreviewBrandFixture } from './previewBrandFixtures'

interface PreviewRuntimeFlowInput {
  brandId: string
  brandName: string
  draftVersion: number
  slogan: string
  templateId: string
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

const createMockPreviewRuntimeApiLoader = async ({
  fixtureId,
  responseMode = 'success'
}: {
  fixtureId: 'mountain-mist' | 'tidal-tea'
  responseMode?: 'success' | 'failure' | 'forbidden'
}) => {
  if (responseMode === 'failure') {
    throw {
      code: 'preview_fetch_failed',
      hint: '切回成功后可重试示例请求',
      message: '模拟接口异常'
    }
  }

  if (responseMode === 'forbidden') {
    throw {
      code: 'preview_forbidden',
      hint: '请切换品牌身份或联系管理员开通预览权限',
      message: '当前账号没有预览该品牌配置的权限'
    }
  }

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
        draftVersion: fixture.draftVersion
      }),
      latencyMs: 18,
      source: 'mock-preview-service'
    },
    serviceResponse: createPreviewRuntimeConfigServiceResponse({
      draftVersion: fixture.draftVersion,
      runtimeConfig: mockPayload.runtimeConfig,
      templateId: mockPayload.templateId
    })
  }
}

export const createPreviewRuntimeApiLoader =
  ({
    loadPreviewRuntimeConfig = createMockPreviewRuntimeApiLoader
  }: {
    loadPreviewRuntimeConfig?: (input: {
      brandId: string
      draftVersion: number
      fixtureId: 'mountain-mist' | 'tidal-tea'
      responseMode?: 'success' | 'failure' | 'forbidden'
    }) => Promise<{
      request: {
        latencyMs: number
        path: string
        query: Record<string, string>
        source: string
      }
      serviceResponse: {
        draftVersion: number
        runtimeConfig: {
          brand?: {
            name?: string
            slogan?: string
          }
          modules?: string[]
          themeVars?: Record<string, string>
        }
        templateId: string
      }
    }>
  } = {}) =>
  async ({
    fixtureId,
    responseMode = 'success'
  }: {
    fixtureId: 'mountain-mist' | 'tidal-tea'
    responseMode?: 'success' | 'failure' | 'forbidden'
  }) => {
    const fixture = getPreviewBrandFixture(fixtureId)
    const { request, serviceResponse } = await loadPreviewRuntimeConfig({
      brandId: fixture.brandId,
      draftVersion: fixture.draftVersion,
      fixtureId,
      responseMode
    })

    return {
      preview: createBrandConfigPreviewModel(serviceResponse),
      request
    }
  }

export const loadBrandConfigPreviewPageProps = createPreviewRuntimeApiLoader()
