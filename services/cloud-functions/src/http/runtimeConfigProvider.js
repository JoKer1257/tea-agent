import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'

export const createPreviewRuntimeConfigSeed = ({
  brandId,
  draftVersion,
  sourceMode = 'draft'
}) => ({
  brandId,
  brandName: `${brandId} 示例品牌`,
  draftVersion,
  providerMeta: {
    provider: 'seed-factory',
    sourceMode
  },
  slogan: '品牌预览骨架已连接',
  sourceMode,
  templateId: `preview-${brandId}`
})

export const createPreviewRuntimeConfigProvider =
  ({
    loadPreviewSeed = async ({ brandId, draftVersion, sourceMode }) =>
      createPreviewRuntimeConfigSeed({
        brandId,
        draftVersion,
        sourceMode
      })
  } = {}) =>
  async ({ brandId, draftVersion, sourceMode = 'draft' }) => {
    const seed = await loadPreviewSeed({
      brandId,
      draftVersion,
      sourceMode
    })
    const mockPayload = buildMockPreviewRuntimeConfig({
      brandName: seed.brandName,
      slogan: seed.slogan,
      templateId: seed.templateId
    })

    return {
      ...createPreviewRuntimeConfigServiceResponse({
        draftVersion: seed.draftVersion,
        runtimeConfig: mockPayload.runtimeConfig,
        templateId: mockPayload.templateId
      }),
      draftVersion: seed.draftVersion,
      providerMeta: seed.providerMeta,
      sourceMode: seed.sourceMode ?? sourceMode
    }
  }
