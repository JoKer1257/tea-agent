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

const createMockPreviewRuntimeApiLoader =
  () =>
  async ({
    fixtureId,
    responseMode = 'success'
  }: {
    fixtureId: 'mountain-mist' | 'tidal-tea'
    responseMode?: 'success' | 'failure'
  }) => {
    if (responseMode === 'failure') {
      throw {
        code: 'preview_fetch_failed',
        hint: '切回成功后可重试示例请求',
        message: '模拟接口异常'
      }
    }

    const fixture = getPreviewBrandFixture(fixtureId)

    return {
      ...createBrandConfigPreviewPageProps(fixture),
      request: {
        ...createPreviewRuntimeConfigQuery({
          brandId: fixture.brandId,
          draftVersion: fixture.draftVersion
        }),
        latencyMs: 18,
        source: 'mock-preview-service'
      }
    }
  }

export const loadBrandConfigPreviewPageProps = createMockPreviewRuntimeApiLoader()
