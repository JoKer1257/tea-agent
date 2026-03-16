import {
  resolveCloudBaseRuntimeConfigTokenFromEnv,
  resolveCloudBaseRuntimeConfigUrlFromEnv
} from './cloudbaseRuntimeConfigEnv.js'

export const createCloudBaseRuntimeConfigGatewayRequest = ({
  action,
  body = {},
  token,
  url
}) => ({
  init: {
    body: JSON.stringify({
      action,
      ...body
    }),
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json'
    },
    method: 'POST'
  },
  url
})

export const createCloudBaseRuntimeConfigHttpRequest = ({
  collection,
  documentId,
  envId,
  token,
  url
}) =>
  createCloudBaseRuntimeConfigGatewayRequest({
    action: 'getDocument',
    body: {
      collection,
      documentId,
      envId
    },
    token,
    url
  })

export const normalizeCloudBaseRuntimeConfigHttpResponse = (payload = {}) => {
  if (payload.success === false && payload.error?.code === 'runtime_config_not_found') {
    return null
  }

  return payload.data?.document ?? payload.document ?? payload.data ?? payload
}

export const normalizeCloudBaseRuntimeConfigGatewayResponse = (payload = {}) => {
  if (payload.success === false) {
    if (payload.error?.code === 'runtime_config_not_found') {
      return null
    }

    throw payload.error ?? {
      code: 'cloudbase_gateway_request_failed',
      message: 'CloudBase gateway request failed'
    }
  }

  return payload.data ?? payload
}

export const createCloudBaseRuntimeConfigGatewayClient =
  ({
    fetchImpl = globalThis.fetch,
    token,
    url
  }) => {
    const requestGateway = async ({ action, body = {} }) => {
      const request = createCloudBaseRuntimeConfigGatewayRequest({
        action,
        body,
        token,
        url
      })
      const response = await fetchImpl(request.url, request.init)
      const payload = await response.json()

      return normalizeCloudBaseRuntimeConfigGatewayResponse(payload)
    }

    return {
      getDocument: async ({ collection, documentId, envId }) => {
        const payload = await requestGateway({
          action: 'getDocument',
          body: {
            collection,
            documentId,
            envId
          }
        })

        return payload?.document ?? payload
      },
      listBrands: async ({
        brandCollection = 'brands',
        collection = 'brand_runtime_configs',
        envId
      }) =>
        requestGateway({
          action: 'listBrands',
          body: {
            brandCollection,
            collection,
            envId
          }
        }),
      updateBrandStatus: async ({
        brandCollection = 'brands',
        brandId,
        envId,
        status
      }) =>
        requestGateway({
          action: 'updateBrandStatus',
          body: {
            brandCollection,
            brandId,
            envId,
            status
          }
        }),
      listAdminActivities: async ({
        brandId,
        envId,
        brandCollection = 'brands',
        collection = 'brand_runtime_configs',
        templateGrantCollection = 'brand_template_grants'
      }) =>
        requestGateway({
          action: 'listAdminActivities',
          body: {
            brandCollection,
            brandId,
            collection,
            envId,
            templateGrantCollection
          }
        }),
      collectEvents: async ({
        envId,
        eventsCollection = 'events_raw',
        records = []
      }) =>
        requestGateway({
          action: 'collectEvents',
          body: {
            envId,
            eventsCollection,
            records
          }
        }),
      getBrandOverviewMetrics: async ({
        brandId,
        envId,
        eventsCollection = 'events_raw'
      }) =>
        requestGateway({
          action: 'getBrandOverviewMetrics',
          body: {
            brandId,
            envId,
            eventsCollection
          }
        }),
      getBrandDailyRollups: async ({
        brandId,
        envId,
        eventsCollection = 'events_raw',
        limit = 7
      }) =>
        requestGateway({
          action: 'getBrandDailyRollups',
          body: {
            brandId,
            envId,
            eventsCollection,
            limit
          }
        }),
      getRollupSchedulerStatus: async ({
        envId,
        eventsCollection = 'events_raw',
        now,
        runCollection = 'analytics_rollup_runs_phase1',
        scheduledHour
      }) =>
        requestGateway({
          action: 'getRollupSchedulerStatus',
          body: {
            envId,
            eventsCollection,
            ...(now ? { now } : {}),
            ...(runCollection ? { runCollection } : {}),
            ...(scheduledHour !== undefined ? { scheduledHour } : {})
          }
        }),
      getRollupHistory: async ({
        envId,
        brandId,
        limit = 10,
        runCollection = 'analytics_rollup_runs_phase1'
      }) =>
        requestGateway({
          action: 'getRollupHistory',
          body: {
            envId,
            ...(brandId ? { brandId } : {}),
            limit,
            ...(runCollection ? { runCollection } : {})
          }
        }),
      runDailyRollups: async ({
        brandId,
        dateFrom,
        dateTo,
        envId,
        eventsCollection = 'events_raw',
        forceRebuild = false,
        platformSnapshotCollection = 'analytics_platform_snapshots',
        rollupRunCollection = 'analytics_rollup_runs_phase1',
        rollupCollection = 'events_daily_rollups'
      }) =>
        requestGateway({
          action: 'runDailyRollups',
          body: {
            envId,
            eventsCollection,
            ...(brandId ? { brandId } : {}),
            ...(dateFrom ? { dateFrom } : {}),
            ...(dateTo ? { dateTo } : {}),
            ...(forceRebuild !== undefined ? { forceRebuild } : {}),
            platformSnapshotCollection,
            ...(rollupRunCollection ? { rollupRunCollection } : {}),
            rollupCollection
          }
        }),
      getBuildInfo: async () =>
        requestGateway({
          action: 'getBuildInfo'
        }),
      getBrandTimeseriesMetrics: async ({
        brandId,
        envId,
        eventsCollection = 'events_raw',
        granularity = 'hour',
        limit = 6
      }) =>
        requestGateway({
          action: 'getBrandTimeseriesMetrics',
          body: {
            brandId,
            envId,
            eventsCollection,
            granularity,
            limit
          }
        }),
      getPlatformOverviewMetrics: async ({
        envId,
        eventsCollection = 'events_raw'
      }) =>
        requestGateway({
          action: 'getPlatformOverviewMetrics',
          body: {
            envId,
            eventsCollection
          }
        }),
      listTemplateGrants: async ({
        brandId,
        envId,
        templateGrantCollection = 'brand_template_grants'
      }) =>
        requestGateway({
          action: 'listTemplateGrants',
          body: {
            brandId,
            envId,
            templateGrantCollection
          }
        }),
      listVersions: async ({ brandId, collection = 'brand_runtime_configs', envId }) =>
        requestGateway({
          action: 'listVersions',
          body: {
            brandId,
            collection,
            envId
          }
        }),
      publishDraft: async ({ brandId, collection = 'brand_runtime_configs', envId, version }) =>
        requestGateway({
          action: 'publishDraft',
          body: {
            brandId,
            collection,
            envId,
            version
          }
        }),
      rollbackPublished: async ({
        brandId,
        collection = 'brand_runtime_configs',
        envId,
        version
      }) =>
        requestGateway({
          action: 'rollbackPublished',
          body: {
            brandId,
            collection,
            envId,
            version
          }
        }),
      saveDraft: async ({
        brandId,
        collection = 'brand_runtime_configs',
        envId,
        runtimeConfig,
        templateId,
        version
      }) =>
        requestGateway({
          action: 'saveDraft',
          body: {
            brandId,
            collection,
            envId,
            runtimeConfig,
            templateId,
            version
          }
        }),
      updateTemplateGrantStatus: async ({
        brandId,
        envId,
        status,
        templateGrantCollection = 'brand_template_grants',
        templateId
      }) =>
        requestGateway({
          action: 'updateTemplateGrantStatus',
          body: {
            brandId,
            envId,
            status,
            templateGrantCollection,
            templateId
          }
        })
    }
  }

export const createCloudBaseRuntimeConfigHttpClient =
  ({
    fetchImpl = globalThis.fetch,
    token,
    url
  }) =>
  createCloudBaseRuntimeConfigGatewayClient({
    fetchImpl,
    token,
    url
  }).getDocument

export const createCloudBaseRuntimeConfigGatewayClientFromEnv = ({
  env = process.env,
  fetchImpl
} = {}) => {
  const url = resolveCloudBaseRuntimeConfigUrlFromEnv({ env })
  const token = resolveCloudBaseRuntimeConfigTokenFromEnv({ env })

  if (!env.CLOUDBASE_ENV_ID || !url) {
    return null
  }

  return createCloudBaseRuntimeConfigGatewayClient({
    fetchImpl,
    token,
    url
  })
}

export const createCloudBaseRuntimeConfigHttpClientFromEnv = ({
  env = process.env,
  fetchImpl
} = {}) =>
  createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })?.getDocument ?? null
