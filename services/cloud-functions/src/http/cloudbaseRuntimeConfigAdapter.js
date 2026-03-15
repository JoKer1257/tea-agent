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

export const normalizeCloudBaseRuntimeConfigDocument = ({
  document = {},
  request
}) => {
  const runtimeConfig =
    document.runtimeConfig ??
    document.runtime_config ??
    (document.brandName || document.slogan
      ? {
          brand: {
            name: document.brandName,
            slogan: document.slogan
          }
        }
      : undefined)

  const brandName =
    document.brandName ??
    runtimeConfig?.brand?.name ??
    `${request.sourceMode}_${request.documentId} 示例品牌`
  const slogan =
    document.slogan ??
    runtimeConfig?.brand?.slogan ??
    'CloudBase 适配骨架待接真实数据'
  const templateId =
    document.templateId ??
    document.template_id ??
    document.template?.id ??
    `cloudbase-${request.sourceMode}-template`

  return {
    brandId: request.brandId,
    brandName,
    providerMeta: {
      collection: request.collection,
      documentId: request.documentId,
      envId: request.envId,
      provider: 'cloudbase-adapter-skeleton',
      sourceMode: request.sourceMode
    },
    ...(runtimeConfig ? { runtimeConfig } : {}),
    slogan,
    templateId
  }
}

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
    const normalizedDocument = normalizeCloudBaseRuntimeConfigDocument({
      document,
      request: {
        ...request,
        brandId
      }
    })

    return {
      ...normalizedDocument,
      draftVersion,
    }
  }
