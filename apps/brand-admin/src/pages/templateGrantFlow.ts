import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'

export const createTemplateGrantCloudBaseEnv = (env: Record<string, string | undefined> = {}) =>
  Object.fromEntries(
    Object.entries({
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
      CLOUDBASE_TEMPLATE_GRANT_COLLECTION:
        env.VITE_CLOUDBASE_TEMPLATE_GRANT_COLLECTION ??
        env.CLOUDBASE_TEMPLATE_GRANT_COLLECTION,
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS ??
        env.CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS
    }).filter(([, value]) => value !== undefined && value !== '')
  ) as Record<string, string>

export const createTemplateGrantRequestHandlers = ({
  env = createTemplateGrantCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestTemplateGrantStatusUpdate,
  requestTemplateGrants
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestTemplateGrantStatusUpdate?: (params: {
    brandId: string
    status: string
    templateId: string
  }) => Promise<Record<string, unknown>>
  requestTemplateGrants?: (params: { brandId: string }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestTemplateGrants || requestTemplateGrantStatusUpdate) {
    return {
      requestTemplateGrantStatusUpdate,
      requestTemplateGrants
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })

  if (liveGatewayClient?.listTemplateGrants && liveGatewayClient?.updateTemplateGrantStatus) {
        return {
          requestTemplateGrants: async ({ brandId }: { brandId: string }) =>
            liveGatewayClient.listTemplateGrants({
              brandId,
              envId: env.CLOUDBASE_ENV_ID,
              templateGrantCollection: env.CLOUDBASE_TEMPLATE_GRANT_COLLECTION
            }),
      requestTemplateGrantStatusUpdate: async ({
        brandId,
        status,
        templateId
      }: {
        brandId: string
        status: string
        templateId: string
        }) =>
        liveGatewayClient.updateTemplateGrantStatus({
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          status,
          templateGrantCollection: env.CLOUDBASE_TEMPLATE_GRANT_COLLECTION,
          templateId
        })
    }
  }

  return {
    requestTemplateGrants: async ({ brandId }: { brandId: string }) => {
      const envelope = await localHandleHttpRequest({
        query: {
          brandId
        },
        requestId: `req_template_grants_${brandId}`,
        routeId: 'template-grants.list'
      })

      return envelope.data
    },
    requestTemplateGrantStatusUpdate: async ({
      brandId,
      status,
      templateId
    }: {
      brandId: string
      status: string
      templateId: string
    }) => {
      const envelope = await localHandleHttpRequest({
        body: {
          brand_id: brandId,
          status,
          templateId
        },
        requestId: `req_template_grants_update_${brandId}_${templateId}`,
        routeId: 'template-grants.update-status'
      })

      return envelope.data
    }
  }
}

export const loadTemplateGrants = async ({
  brandId = 'brand_001',
  requestTemplateGrants
}: {
  brandId?: string
  requestTemplateGrants?: (params: { brandId: string }) => Promise<Record<string, unknown>>
} = {}) =>
  createTemplateGrantRequestHandlers({
    requestTemplateGrants
  }).requestTemplateGrants({
    brandId
  })

export const updateTemplateGrantStatus = async ({
  brandId = 'brand_001',
  requestTemplateGrantStatusUpdate,
  status,
  templateId
}: {
  brandId?: string
  requestTemplateGrantStatusUpdate?: (params: {
    brandId: string
    status: string
    templateId: string
  }) => Promise<Record<string, unknown>>
  status?: string
  templateId?: string
} = {}) =>
  createTemplateGrantRequestHandlers({
    requestTemplateGrantStatusUpdate
  }).requestTemplateGrantStatusUpdate({
    brandId,
    status: status ?? 'active',
    templateId: templateId ?? ''
  })
