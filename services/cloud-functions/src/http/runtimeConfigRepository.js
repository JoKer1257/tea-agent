import { buildMockPreviewRuntimeConfig } from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'

const createSeedDocument = ({
  brandId,
  brandName,
  slogan,
  sourceMode,
  templateId,
  version
}) => ({
  brandId,
  brandName,
  documentId: `${sourceMode}_${brandId}_v${version}`,
  runtimeConfig: buildMockPreviewRuntimeConfig({
    brandName,
    slogan,
    templateId
  }).runtimeConfig,
  slogan,
  sourceMode,
  templateId,
  version
})

const DEFAULT_SEED_DOCUMENTS = [
  createSeedDocument({
    brandId: 'brand_001',
    brandName: '山雾茶社',
    slogan: '春山新芽，慢火出香',
    sourceMode: 'draft',
    templateId: 'classic-landing',
    version: 7
  }),
  createSeedDocument({
    brandId: 'brand_001',
    brandName: '山雾茶社',
    slogan: '林谷茶香，层层回甘',
    sourceMode: 'draft',
    templateId: 'classic-landing',
    version: 6
  }),
  createSeedDocument({
    brandId: 'brand_001',
    brandName: '山雾茶社',
    slogan: '松风入盏，茶气入山',
    sourceMode: 'published',
    templateId: 'classic-landing',
    version: 5
  }),
  createSeedDocument({
    brandId: 'brand_002',
    brandName: '潮汐茶铺',
    slogan: '海风入盏，焙火回甘',
    sourceMode: 'draft',
    templateId: 'coastal-story',
    version: 3
  }),
  createSeedDocument({
    brandId: 'brand_002',
    brandName: '潮汐茶铺',
    slogan: '海盐焙香，回甘轻扬',
    sourceMode: 'published',
    templateId: 'coastal-story',
    version: 2
  })
]

export const createRuntimeConfigDocumentId = ({ brandId, sourceMode, version }) =>
  `${sourceMode}_${brandId}_v${version}`

const sortVersionsDesc = (versions) => [...versions].sort((left, right) => right - left)

export const createMockRuntimeConfigRepository = ({
  seedDocuments = DEFAULT_SEED_DOCUMENTS
} = {}) => {
  const documents = new Map(
    seedDocuments.map((document) => [
      createRuntimeConfigDocumentId({
        brandId: document.brandId,
        sourceMode: document.sourceMode,
        version: document.version
      }),
      {
        ...document,
        documentId:
          document.documentId ??
          createRuntimeConfigDocumentId({
            brandId: document.brandId,
            sourceMode: document.sourceMode,
            version: document.version
          })
      }
    ])
  )

  const getDocument = ({ brandId, sourceMode = 'draft', version }) =>
    documents.get(
      createRuntimeConfigDocumentId({
        brandId,
        sourceMode,
        version
      })
    ) ?? null

  const listVersions = ({ brandId }) => {
    const brandDocuments = [...documents.values()].filter((document) => document.brandId === brandId)
    const draftVersions = sortVersionsDesc(
      brandDocuments
        .filter((document) => document.sourceMode === 'draft')
        .map((document) => document.version)
    )
    const publishedVersions = sortVersionsDesc(
      brandDocuments
        .filter((document) => document.sourceMode === 'published')
        .map((document) => document.version)
    )

    return {
      brandId,
      draftVersions,
      latestDraftVersion: draftVersions[0] ?? null,
      latestPublishedVersion: publishedVersions[0] ?? null,
      publishedVersions
    }
  }

  const saveDraft = ({ brandId, runtimeConfig, templateId, version }) => {
    const existingDraft = getDocument({
      brandId,
      sourceMode: 'draft',
      version
    })
    const brandName =
      runtimeConfig?.brand?.name ??
      existingDraft?.brandName ??
      `${brandId} 草稿品牌`
    const slogan =
      runtimeConfig?.brand?.slogan ??
      existingDraft?.slogan ??
      '请完善品牌标语'
    const nextDocument = {
      brandId,
      brandName,
      documentId: createRuntimeConfigDocumentId({
        brandId,
        sourceMode: 'draft',
        version
      }),
      runtimeConfig,
      slogan,
      sourceMode: 'draft',
      templateId: templateId ?? existingDraft?.templateId ?? `draft-${brandId}`,
      version
    }

    documents.set(nextDocument.documentId, nextDocument)

    return nextDocument
  }

  const publishDraft = ({ brandId, version }) => {
    const draftDocument = getDocument({
      brandId,
      sourceMode: 'draft',
      version
    })

    if (!draftDocument) {
      return null
    }

    const publishedDocument = {
      ...draftDocument,
      documentId: createRuntimeConfigDocumentId({
        brandId,
        sourceMode: 'published',
        version
      }),
      sourceMode: 'published'
    }

    documents.set(publishedDocument.documentId, publishedDocument)

    return publishedDocument
  }

  const rollbackPublished = ({ brandId, version }) => {
    const targetPublishedDocument = getDocument({
      brandId,
      sourceMode: 'published',
      version
    })

    if (!targetPublishedDocument) {
      return null
    }

    const versionState = listVersions({ brandId })
    const nextVersion =
      Math.max(
        versionState.latestDraftVersion ?? 0,
        versionState.latestPublishedVersion ?? 0
      ) + 1

    const rolledBackDocument = {
      ...targetPublishedDocument,
      documentId: createRuntimeConfigDocumentId({
        brandId,
        sourceMode: 'published',
        version: nextVersion
      }),
      rolledBackFromVersion: version,
      sourceMode: 'published',
      version: nextVersion
    }

    documents.set(rolledBackDocument.documentId, rolledBackDocument)

    return rolledBackDocument
  }

  return {
    getDocument,
    listVersions,
    publishDraft,
    rollbackPublished,
    saveDraft
  }
}

export const createDefaultRuntimeConfigRepository = () => createMockRuntimeConfigRepository()
