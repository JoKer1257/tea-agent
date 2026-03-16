import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'

export const createSuperBrandCatalogCloudBaseEnv = (
  env: Record<string, string | undefined> = {}
) =>
  Object.fromEntries(
    Object.entries({
      CLOUDBASE_BRAND_COLLECTION:
        env.VITE_CLOUDBASE_BRAND_COLLECTION ?? env.CLOUDBASE_BRAND_COLLECTION,
      CLOUDBASE_API_TOKEN: env.VITE_CLOUDBASE_API_TOKEN ?? env.CLOUDBASE_API_TOKEN,
      CLOUDBASE_ENV_ID: env.VITE_CLOUDBASE_ENV_ID ?? env.CLOUDBASE_ENV_ID,
      CLOUDBASE_GATEWAY_BASE_URL:
        env.VITE_CLOUDBASE_GATEWAY_BASE_URL ?? env.CLOUDBASE_GATEWAY_BASE_URL,
      CLOUDBASE_HTTP_ACCESS_BASE_URL:
        env.VITE_CLOUDBASE_HTTP_ACCESS_BASE_URL ?? env.CLOUDBASE_HTTP_ACCESS_BASE_URL,
      CLOUDBASE_REGION: env.VITE_CLOUDBASE_REGION ?? env.CLOUDBASE_REGION,
      CLOUDBASE_RUNTIME_CONFIG_ENDPOINT:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT ?? env.CLOUDBASE_RUNTIME_CONFIG_ENDPOINT,
      CLOUDBASE_RUNTIME_CONFIG_TOKEN:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_TOKEN ?? env.CLOUDBASE_RUNTIME_CONFIG_TOKEN,
      CLOUDBASE_RUNTIME_CONFIG_URL:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_URL ?? env.CLOUDBASE_RUNTIME_CONFIG_URL,
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS ??
        env.CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS
    }).filter(([, value]) => value !== undefined && value !== '')
  ) as Record<string, string>

export const createSuperBrandCatalogCards = (catalog = { brands: [] as Array<Record<string, unknown>> }) => {
  const brands = Array.isArray(catalog.brands) ? catalog.brands : []
  const publishedCount = brands.filter((brand) => brand.latestPublishedVersion != null).length
  const draftOnlyCount = brands.filter(
    (brand) => brand.latestDraftVersion != null && brand.latestPublishedVersion == null
  ).length

  return [
    { label: '品牌总数', testId: 'super-brand-card-total', value: brands.length },
    { label: '已发布品牌', testId: 'super-brand-card-published', value: publishedCount },
    { label: '仅草稿品牌', testId: 'super-brand-card-draft-only', value: draftOnlyCount }
  ]
}

export const createSuperBrandCatalogRequestHandlers = ({
  env = createSuperBrandCatalogCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestBrandCatalog
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestBrandCatalog?: () => Promise<Record<string, unknown>>
} = {}) => {
  if (requestBrandCatalog) {
    return {
      requestBrandCatalog
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })

  if (liveGatewayClient?.listBrands) {
    return {
      requestBrandCatalog: async () =>
        liveGatewayClient.listBrands({
          brandCollection: env.CLOUDBASE_BRAND_COLLECTION,
          envId: env.CLOUDBASE_ENV_ID
        })
    }
  }

  return {
    requestBrandCatalog: async () => {
      const envelope = await localHandleHttpRequest({
        requestId: 'req_super_brand_catalog_demo',
        routeId: 'brands.list'
      })

      return envelope.data
    }
  }
}

export const loadSuperBrandCatalog = async ({
  requestBrandCatalog
}: {
  requestBrandCatalog?: () => Promise<Record<string, unknown>>
} = {}) => {
  const catalog = await createSuperBrandCatalogRequestHandlers({
    requestBrandCatalog
  }).requestBrandCatalog()

  return {
    brands: catalog.brands ?? [],
    cards: createSuperBrandCatalogCards(catalog),
    total: catalog.total ?? 0
  }
}
