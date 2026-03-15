import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'

export const createPreviewRuntimeConfigSeed = ({ brandId, draftVersion }) => ({
  brandId,
  brandName: `${brandId} 示例品牌`,
  draftVersion,
  slogan: '品牌预览骨架已连接',
  templateId: `preview-${brandId}`
})

export const createPreviewRuntimeConfigProvider =
  ({
    loadPreviewSeed = async ({ brandId, draftVersion }) =>
      createPreviewRuntimeConfigSeed({
        brandId,
        draftVersion
      })
  } = {}) =>
  async ({ brandId, draftVersion }) => {
    const seed = await loadPreviewSeed({
      brandId,
      draftVersion
    })
    const mockPayload = buildMockPreviewRuntimeConfig({
      brandName: seed.brandName,
      slogan: seed.slogan,
      templateId: seed.templateId
    })

    return createPreviewRuntimeConfigServiceResponse({
      draftVersion: seed.draftVersion,
      runtimeConfig: mockPayload.runtimeConfig,
      templateId: mockPayload.templateId
    })
  }
