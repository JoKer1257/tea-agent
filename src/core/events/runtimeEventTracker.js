import {
  createCollectBatchRequest,
  handleHttpRequest
} from '../../../services/cloud-functions/src/http/index.js'
import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { ensureConsumerAiRequestContext } from '../auth/consumerAiAuthSession.js'

const DEFAULT_EVENTS_COLLECTION = 'events_raw'
const CLIENT_ID_STORAGE_KEY = 'tea_agent_runtime_client_id'
const PENDING_EVENT_QUEUE_STORAGE_KEY = 'tea_agent_runtime_pending_events'
const MAX_EVENT_RETRY_COUNT = 2

const createRandomClientId = () => `cli_${Math.random().toString(36).slice(2, 10)}`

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

const createStorageQueueItem = ({ record, retryCount = 0 }) => ({
  record,
  retryCount
})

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

const readPendingEventQueue = ({ storage = globalThis.localStorage } = {}) => {
  if (!storage) {
    return []
  }

  try {
    const rawValue = storage.getItem(PENDING_EVENT_QUEUE_STORAGE_KEY)
    if (!rawValue) {
      return []
    }

    const parsedValue = JSON.parse(rawValue)
    if (!Array.isArray(parsedValue)) {
      return []
    }

    return parsedValue
      .filter((item) => item && typeof item === 'object' && item.record)
      .map((item) =>
        createStorageQueueItem({
          record: item.record,
          retryCount: Number(item.retryCount ?? 0)
        })
      )
  } catch {
    return []
  }
}

const writePendingEventQueue = ({
  queue = [],
  storage = globalThis.localStorage
} = {}) => {
  if (!storage) {
    return
  }

  storage.setItem(PENDING_EVENT_QUEUE_STORAGE_KEY, JSON.stringify(queue))
}

export const createEventTsBucket = (timestamp = '') => timestamp.slice(0, 16)

export const createRuntimeEventIdempotencyKey = ({
  brandId,
  eventName,
  sessionId = 'anonymous-session',
  tsBucket
}) =>
  `${String(brandId)}:${String(sessionId || 'anonymous-session')}:${String(eventName)}:${String(tsBucket)}`

export const createRuntimeBusinessEventRecord = ({
  brandId,
  clientId,
  eventName,
  now = new Date().toISOString(),
  openid = '',
  page,
  properties = {},
  runtimeModules = [],
  sessionId = '',
  userId = ''
}) => {
  const tsBucket = createEventTsBucket(now)
  const idempotencyKey = createRuntimeEventIdempotencyKey({
    brandId,
    eventName,
    sessionId,
    tsBucket
  })

  return {
    brand_id: String(brandId),
    client_id: clientId,
    event: eventName,
    properties: {
      ...properties,
      idempotencyKey,
      openid,
      page,
      runtimeModules,
      sessionId,
      ts: now,
      userId
    },
    request_id: `req_event_${eventName}_${brandId}_${idempotencyKey}`,
    timestamp: now,
    ...(userId ? { user_id: userId } : {})
  }
}

export const createPageViewEventRecord = ({
  brandId,
  clientId,
  now = new Date().toISOString(),
  pageKey,
  runtimeModules = [],
  routePath,
  userId
}) =>
  createRuntimeBusinessEventRecord({
    brandId,
    clientId,
    eventName: 'page_view',
    now,
    page: routePath,
    properties: {
      pageKey,
      routePath
    },
    runtimeModules,
    userId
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
  resolveClientId = () => resolveRuntimeClientId(),
  storage = globalThis.localStorage
} = {}) => {
  const requestHandlers = createRuntimeEventRequestHandlers({
    requestCollectEvents
  })

  const flushQueue = async ({ queue = [] } = {}) => {
    if (queue.length === 0) {
      return {
        queued: 0,
        sent: 0
      }
    }

    try {
      const response = await requestHandlers.requestCollectEvents({
        records: queue.map((item) => item.record)
      })
      writePendingEventQueue({
        queue: [],
        storage
      })

      return {
        queued: 0,
        response,
        sent: queue.length
      }
    } catch (error) {
      const retryQueue = queue
        .map((item) =>
          createStorageQueueItem({
            record: item.record,
            retryCount: Number(item.retryCount ?? 0) + 1
          })
        )
        .filter((item) => item.retryCount <= MAX_EVENT_RETRY_COUNT)
      writePendingEventQueue({
        queue: retryQueue,
        storage
      })

      return {
        error,
        queued: retryQueue.length,
        sent: 0
      }
    }
  }

  const trackRecords = async ({ records = [] } = {}) => {
    if (records.length === 0) {
      return {
        queued: readPendingEventQueue({
          storage
        }).length,
        sent: 0
      }
    }

    const queue = [
      ...readPendingEventQueue({
        storage
      }),
      ...records.map((record) =>
        createStorageQueueItem({
          record
        })
      )
    ]

    return flushQueue({
      queue
    })
  }

  const buildConsumerEventRecord = ({
    brandId,
    eventName,
    channel,
    page,
    properties = {},
    runtimeModules = []
  }) => {
    const authContext = ensureConsumerAiRequestContext({
      brandId,
      channel,
      storage
    })

    return createRuntimeBusinessEventRecord({
      brandId: String(brandId),
      clientId: resolveClientId(),
      eventName,
      now: getNow(),
      openid: authContext.openid,
      page,
      properties,
      runtimeModules,
      sessionId: authContext.sessionId,
      userId: authContext.userId
    })
  }

  return {
    flushPendingEvents: async () =>
      flushQueue({
        queue: readPendingEventQueue({
          storage
        })
      }),
    trackBusinessEvent: async ({
      brandId,
      channel = 'consumer',
      eventName,
      page,
      properties = {},
      runtimeModules = []
    }) => {
      if (!brandId || !eventName) {
        return {
          skipped: true
        }
      }

      const record = buildConsumerEventRecord({
        brandId,
        channel,
        eventName,
        page,
        properties,
        runtimeModules
      })
      const result = await trackRecords({
        records: [record]
      })

      return {
        record,
        ...result
      }
    },
    trackBusinessEventsBatch: async ({
      brandId,
      channel = 'consumer',
      eventName,
      page,
      runtimeModules = [],
      records = []
    }) => {
      if (!brandId || !eventName || records.length === 0) {
        return {
          skipped: true
        }
      }

      const normalizedRecords = records.map((item = {}) =>
        buildConsumerEventRecord({
          brandId,
          channel,
          eventName,
          page,
          properties: item.properties ?? {},
          runtimeModules
        })
      )

      const result = await trackRecords({
        records: normalizedRecords
      })

      return {
        records: normalizedRecords,
        ...result
      }
    },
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
      const result = await trackRecords({
        records: [record]
      })

      return {
        record,
        ...result
      }
    }
  }
}
