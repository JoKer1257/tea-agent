export const createCloudBasePreviewSeedRequest = ({
  brandId,
  draftVersion,
  sourceMode = 'draft',
  envId = 'tea-platform-preview',
  collection = 'brand_runtime_configs'
}) => ({
  collection,
  documentId: `${sourceMode}_${brandId}_v${draftVersion}`,
  envId,
  sourceMode
})

export const createCloudBasePreviewSeedAdapter =
  ({
    envId = 'tea-platform-preview',
    collection = 'brand_runtime_configs',
    loadDocument = async (request) => ({
      brandName: `${request.sourceMode}_${request.documentId} 示例品牌`,
      slogan: 'CloudBase 适配骨架待接真实数据',
      templateId: `cloudbase-${request.sourceMode}-template`
    })
  } = {}) =>
  async ({ brandId, draftVersion, sourceMode = 'draft' }) => {
    const request = createCloudBasePreviewSeedRequest({
      brandId,
      collection,
      draftVersion,
      envId,
      sourceMode
    })
    const document = await loadDocument(request)

    return {
      brandId,
      brandName: document.brandName,
      draftVersion,
      providerMeta: {
        collection: request.collection,
        documentId: request.documentId,
        envId: request.envId,
        provider: 'cloudbase-adapter-skeleton',
        sourceMode: request.sourceMode
      },
      slogan: document.slogan,
      templateId: document.templateId
    }
  }
