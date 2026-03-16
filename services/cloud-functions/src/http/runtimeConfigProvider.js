import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'
import { createCloudBasePreviewSeedAdapter } from './cloudbaseRuntimeConfigAdapter.js'
import { createDefaultRuntimeConfigRepository } from './runtimeConfigRepository.js'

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
    loadPreviewSeed,
    repository = createDefaultRuntimeConfigRepository(),
    env,
    fetchImpl,
    loadDraftSeed = async ({ brandId, draftVersion, sourceMode }) =>
      repository.getDocument({
        brandId,
        sourceMode,
        version: draftVersion
      }) ??
      createPreviewRuntimeConfigSeed({
        brandId,
        draftVersion,
        sourceMode
      }),
    loadPublishedSeed = createCloudBasePreviewSeedAdapter({
      env,
      fetchImpl
    })
  } = {}) =>
  async ({ brandId, draftVersion, sourceMode = 'draft' }) => {
    const seedLoader =
      loadPreviewSeed ??
      (sourceMode === 'published' ? loadPublishedSeed : loadDraftSeed)
    const seed = await seedLoader({
      brandId,
      draftVersion,
      sourceMode
    })
    const mockPayload = buildMockPreviewRuntimeConfig({
      brandName: seed.brandName,
      slogan: seed.slogan,
      templateId: seed.templateId
    })
    const runtimeConfig = seed.runtimeConfig ?? mockPayload.runtimeConfig

    return {
      ...createPreviewRuntimeConfigServiceResponse({
        draftVersion: seed.draftVersion ?? seed.version ?? draftVersion,
        runtimeConfig,
        templateId: seed.templateId ?? mockPayload.templateId
      }),
      draftVersion: seed.draftVersion ?? seed.version ?? draftVersion,
      providerMeta: seed.providerMeta,
      sourceMode: seed.sourceMode ?? sourceMode
    }
  }
