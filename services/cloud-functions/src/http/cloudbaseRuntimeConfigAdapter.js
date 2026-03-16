import { createCloudBaseRuntimeConfigHttpClientFromEnv } from './cloudbaseRuntimeConfigHttpClient.js'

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
          },
          modules: ['hero', 'product-grid', 'coupon-strip'],
          themeVars: {
            '--brand-accent': '#2f6b3f',
            '--brand-bg': '#f7f1e8'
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

export const createRuntimeConfigNotFoundError = ({
  brandId,
  sourceMode = 'published'
}) => ({
  code: 'runtime_config_not_found',
  hint: '请先发布该品牌的运行时配置后再查看发布态预览',
  message: `未找到该品牌的${sourceMode === 'published' ? '已发布' : '草稿'}运行时配置`,
  status: 404
})

export const createCloudBasePreviewSeedAdapter =
  ({
    envId = 'tea-platform-preview',
    collection = 'brand_runtime_configs',
    env,
    fetchImpl,
    loadDocument = async (request) => {
      const httpClient = createCloudBaseRuntimeConfigHttpClientFromEnv({
        env,
        fetchImpl
      })

      if (httpClient) {
        return httpClient({
          collection: request.collection,
          documentId: request.documentId,
          envId: envId
        })
      }

      if (request.documentId.includes('brand_missing')) {
        return null
      }

      return {
        brandName: `${request.sourceMode}_${request.documentId} 示例品牌`,
        slogan: 'CloudBase 适配骨架待接真实数据',
        templateId: `cloudbase-${request.sourceMode}-template`
      }
    }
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

    if (!document) {
      throw createRuntimeConfigNotFoundError({
        brandId,
        sourceMode
      })
    }

    const normalizedDocument = normalizeCloudBaseRuntimeConfigDocument({
      document,
      request: {
        ...request,
        brandId
      }
    })

    return {
      ...normalizedDocument,
      draftVersion
    }
  }
