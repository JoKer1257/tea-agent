import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'
import { createAdminActivityLog } from './adminDemoSummary'
import { loadBrandCatalog } from './brandCatalogFlow'
import { loadTemplateGrants } from './templateGrantFlow'

export const createAdminActivityCloudBaseEnv = (env: Record<string, string | undefined> = {}) =>
  Object.fromEntries(
    Object.entries({
      CLOUDBASE_API_TOKEN: env.VITE_CLOUDBASE_API_TOKEN ?? env.CLOUDBASE_API_TOKEN,
      CLOUDBASE_BRAND_COLLECTION:
        env.VITE_CLOUDBASE_BRAND_COLLECTION ?? env.CLOUDBASE_BRAND_COLLECTION,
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
        env.CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS,
      CLOUDBASE_TEMPLATE_GRANT_COLLECTION:
        env.VITE_CLOUDBASE_TEMPLATE_GRANT_COLLECTION ??
        env.CLOUDBASE_TEMPLATE_GRANT_COLLECTION
    }).filter(([, value]) => value !== undefined && value !== '')
  ) as Record<string, string>

export const createAdminActivityRequestHandlers = ({
  env = createAdminActivityCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestAdminActivityLog
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestAdminActivityLog?: (params: { brandId?: string }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestAdminActivityLog) {
    return {
      requestAdminActivityLog
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })

  if (liveGatewayClient?.listAdminActivities) {
    return {
      requestAdminActivityLog: async ({ brandId }: { brandId?: string }) =>
        liveGatewayClient.listAdminActivities({
          brandCollection: env.CLOUDBASE_BRAND_COLLECTION,
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          templateGrantCollection: env.CLOUDBASE_TEMPLATE_GRANT_COLLECTION
        })
    }
  }

  return {
    requestAdminActivityLog: async ({ brandId }: { brandId?: string }) => {
      const envelope = await localHandleHttpRequest({
        query: {
          ...(brandId ? { brandId } : {})
        },
        requestId: `req_admin_activity_${brandId ?? 'all'}`,
        routeId: 'admin-activity.list'
      })

      return envelope.data
    }
  }
}

export const loadAdminActivityLog = ({
  brandId,
  createActivityLog = createAdminActivityLog
}: {
  brandId?: string
  createActivityLog?: typeof createAdminActivityLog
} = {}) => {
  const items = createActivityLog()

  return {
    brandId,
    items: brandId ? items.filter((item) => item.brandId === brandId) : items
  }
}

export const loadLiveAdminActivityLog = async ({
  brandId,
  createActivityLog = createAdminActivityLog,
  loadBrandCatalogFn = loadBrandCatalog,
  loadTemplateGrantsFn = loadTemplateGrants,
  requestAdminActivityLog
}: {
  brandId?: string
  createActivityLog?: typeof createAdminActivityLog
  loadBrandCatalogFn?: typeof loadBrandCatalog
  loadTemplateGrantsFn?: typeof loadTemplateGrants
  requestAdminActivityLog?: (params: { brandId?: string }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestAdminActivityLog) {
    return createAdminActivityRequestHandlers({
      requestAdminActivityLog
    }).requestAdminActivityLog({
      brandId
    })
  }

  const liveHandlers = createAdminActivityRequestHandlers()
  if (liveHandlers.requestAdminActivityLog) {
    try {
      return await liveHandlers.requestAdminActivityLog({
        brandId
      })
    } catch {
      // fall through to local composition
    }
  }

  const brandCatalog = await loadBrandCatalogFn()
  const brands = brandCatalog.brands ?? []
  const templateGrantGroups = await Promise.all(
    brands.map(async (brand) => ({
      brandId: brand.brandId,
      grants: (await loadTemplateGrantsFn({
        brandId: brand.brandId
      })).grants
    }))
  )

  return loadAdminActivityLog({
    brandId,
    createActivityLog: () =>
      createActivityLog({
        brands,
        templateGrantGroups,
        versionStates: brands.map((brand) => ({
          brandId: brand.brandId,
          latestDraftVersion: brand.latestDraftVersion,
          latestPublishedVersion: brand.latestPublishedVersion
        }))
      })
  })
}
