import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'

export const createBrandCatalogCloudBaseEnv = (env: Record<string, string | undefined> = {}) =>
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

export const createBrandCatalogRequestHandlers = ({
  env = createBrandCatalogCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestBrandCatalog,
  requestBrandStatusUpdate
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestBrandCatalog?: () => Promise<Record<string, unknown>>
  requestBrandStatusUpdate?: (params: {
    brandId: string
    status: string
  }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestBrandCatalog || requestBrandStatusUpdate) {
    return {
      requestBrandCatalog,
      requestBrandStatusUpdate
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
        }),
      requestBrandStatusUpdate: async ({ brandId, status }: { brandId: string; status: string }) =>
        liveGatewayClient.updateBrandStatus?.({
          brandCollection: env.CLOUDBASE_BRAND_COLLECTION,
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          status
        })
    }
  }

  return {
    requestBrandCatalog: async () => {
      const envelope = await localHandleHttpRequest({
        requestId: 'req_brand_catalog_demo',
        routeId: 'brands.list'
      })

      return envelope.data
    },
    requestBrandStatusUpdate: async ({
      brandId,
      status
    }: {
      brandId: string
      status: string
    }) => {
      const envelope = await localHandleHttpRequest({
        body: {
          brand_id: brandId,
          status
        },
        requestId: `req_brand_status_${brandId}_${status}`,
        routeId: 'brands.update-status'
      })

      return envelope.data
    }
  }
}

export const loadBrandCatalog = async ({
  requestBrandCatalog
}: {
  requestBrandCatalog?: () => Promise<Record<string, unknown>>
} = {}) => {
  const handlers = createBrandCatalogRequestHandlers({
    requestBrandCatalog
  })

  return handlers.requestBrandCatalog()
}

export const updateBrandCatalogStatus = async ({
  brandId,
  requestBrandStatusUpdate,
  status
}: {
  brandId: string
  requestBrandStatusUpdate?: (params: {
    brandId: string
    status: string
  }) => Promise<Record<string, unknown>>
  status: string
}) =>
  createBrandCatalogRequestHandlers({
    requestBrandStatusUpdate
  }).requestBrandStatusUpdate({
    brandId,
    status
  })
