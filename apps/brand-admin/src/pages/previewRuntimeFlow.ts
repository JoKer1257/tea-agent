import { createBrandConfigPreviewModel } from './brandConfigPreviewModel'
import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'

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
