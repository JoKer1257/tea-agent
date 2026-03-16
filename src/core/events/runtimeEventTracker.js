import {
  createCollectBatchRequest,
  handleHttpRequest
} from '../../../services/cloud-functions/src/http/index.js'
import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'

const DEFAULT_EVENTS_COLLECTION = 'events_raw'
const CLIENT_ID_STORAGE_KEY = 'tea_agent_runtime_client_id'

const createRandomClientId = () =>
  `cli_${Math.random().toString(36).slice(2, 10)}`

export const createConsumerEventsCloudBaseEnv = (env = {}) =>
  Object.fromEntries(
    Object.entries({
      CLOUDBASE_API_TOKEN: env.VITE_CLOUDBASE_API_TOKEN ?? env.CLOUDBASE_API_TOKEN,
      CLOUDBASE_ENV_ID: env.VITE_CLOUDBASE_ENV_ID ?? env.CLOUDBASE_ENV_ID,
      CLOUDBASE_EVENTS_COLLECTION:
        env.VITE_CLOUDBASE_EVENTS_COLLECTION ?? env.CLOUDBASE_EVENTS_COLLECTION,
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
  )

export const resolveRuntimeClientId = ({
  randomId = createRandomClientId,
  storage = globalThis.localStorage
} = {}) => {
  if (!storage) {
    return randomId()
  }

  const currentClientId = storage.getItem(CLIENT_ID_STORAGE_KEY)

  if (currentClientId) {
    return currentClientId
  }

  const nextClientId = randomId()
  storage.setItem(CLIENT_ID_STORAGE_KEY, nextClientId)
  return nextClientId
}

export const createPageViewEventRecord = ({
  brandId,
  clientId,
  now = new Date().toISOString(),
  pageKey,
  runtimeModules = [],
  routePath,
  userId
}) => ({
  brand_id: brandId,
  client_id: clientId,
  event: 'page_view',
  properties: {
    pageKey,
    routePath,
    runtimeModules
  },
  request_id: `req_page_view_${brandId}_${pageKey}_${now}`,
  timestamp: now,
  ...(userId ? { user_id: userId } : {})
})

export const createRuntimeEventRequestHandlers = ({
  env = createConsumerEventsCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestCollectEvents
} = {}) => {
  if (requestCollectEvents) {
    return {
      requestCollectEvents
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })

  if (liveGatewayClient?.collectEvents) {
    return {
      requestCollectEvents: async ({ records = [] }) =>
        liveGatewayClient.collectEvents({
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION ?? DEFAULT_EVENTS_COLLECTION,
          records
        })
    }
  }

  return {
    requestCollectEvents: async ({ records = [] }) =>
      localHandleHttpRequest({
        ...createCollectBatchRequest({
          events: records
        }),
        requestId: `req_consumer_event_batch_${records.length}`
      })
  }
}

export const createRuntimePageEventTracker = ({
  getNow = () => new Date().toISOString(),
  requestCollectEvents,
  resolveClientId = () => resolveRuntimeClientId()
} = {}) => ({
  trackPageView: async ({
    brandId,
    pageKey,
    routePath,
    runtimeModules = [],
    userId
  }) => {
    if (!brandId || !pageKey) {
      return {
        skipped: true
      }
    }

    const record = createPageViewEventRecord({
      brandId: String(brandId),
      clientId: resolveClientId(),
      now: getNow(),
      pageKey,
      routePath,
      runtimeModules,
      userId
    })

    const response = await createRuntimeEventRequestHandlers({
      requestCollectEvents
    }).requestCollectEvents({
      records: [record]
    })

    return {
      record,
      response
    }
  }
})
