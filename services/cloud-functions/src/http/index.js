import { createDefaultHttpEntry } from './httpEntry.js'
import { createWeChatAuthRequest } from './authWechat.js'

export const HTTP_ROUTE_IDS = [
  'health.check',
  'auth.token.introspect',
  'auth.wechat.login',
  'analytics.brand-daily-rollups',
  'analytics.brand-overview',
  'analytics.rollup-run',
  'analytics.rollup-history',
  'analytics.rollup-status',
  'analytics.brand-timeseries',
  'analytics.platform-overview',
  'brands.list',
  'brands.update-status',
  'template-grants.list',
  'template-grants.update-status',
  'runtime-config.get',
  'runtime-config.versions',
  'runtime-config.save-draft',
  'runtime-config.publish',
  'runtime-config.rollback',
  'events.collect',
  'events.collect-batch'
]

export const createRuntimeConfigRequest = ({
  brandId,
  preview = false,
  sourceMode,
  version
}) => ({
  params: { brandId },
  query: {
    preview,
    ...(sourceMode ? { sourceMode } : {}),
    version
  },
  routeId: 'runtime-config.get'
})

export const createBrandListRequest = () => ({
  routeId: 'brands.list'
})

export const createUpdateBrandStatusRequest = ({
  brandId,
  status
}) => ({
  body: {
    brand_id: brandId,
    status
  },
  routeId: 'brands.update-status'
})

export const createBrandOverviewMetricsRequest = ({ brandId }) => ({
  query: {
    brandId
  },
  routeId: 'analytics.brand-overview'
})

export const createBrandDailyRollupsRequest = ({ brandId, limit = 7 }) => ({
  query: {
    brandId,
    limit
  },
  routeId: 'analytics.brand-daily-rollups'
})

export const createBrandRollupStatusRequest = ({
  eventsCollection,
  now,
  runCollection,
  scheduledHour
} = {}) => ({
  query: {
    ...(eventsCollection ? { eventsCollection } : {}),
    ...(now ? { now } : {}),
    ...(runCollection ? { runCollection } : {}),
    ...(scheduledHour !== undefined ? { scheduledHour } : {})
  },
  routeId: 'analytics.rollup-status'
})

export const createBrandRollupHistoryRequest = ({
  brandId,
  limit
} = {}) => ({
  query: {
    ...(brandId ? { brandId } : {}),
    ...(limit !== undefined ? { limit } : {})
  },
  routeId: 'analytics.rollup-history'
})

export const createBrandRollupRunRequest = ({
  brandId,
  dateFrom,
  dateTo,
  eventsCollection,
  forceRebuild,
  now,
  runCollection
} = {}) => ({
  query: {
    ...(brandId ? { brandId } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
    ...(eventsCollection ? { eventsCollection } : {}),
    ...(forceRebuild !== undefined ? { forceRebuild } : {}),
    ...(now ? { now } : {}),
    ...(runCollection ? { runCollection } : {})
  },
  routeId: 'analytics.rollup-run'
})

export const createBrandTimeseriesMetricsRequest = ({
  brandId,
  granularity = 'hour',
  limit = 6
}) => ({
  query: {
    brandId,
    granularity,
    limit
  },
  routeId: 'analytics.brand-timeseries'
})

export const createPlatformOverviewRequest = () => ({
  routeId: 'analytics.platform-overview'
})

export const createTemplateGrantsRequest = ({ brandId }) => ({
  query: {
    brandId
  },
  routeId: 'template-grants.list'
})

export const createUpdateTemplateGrantRequest = ({
  brandId,
  status,
  templateId
}) => ({
  body: {
    brand_id: brandId,
    status,
    templateId
  },
  routeId: 'template-grants.update-status'
})

export const createCollectRequest = ({ brandId, event }) => ({
  body: {
    brand_id: brandId,
    event
  },
  routeId: 'events.collect'
})

export const createRuntimeConfigVersionsRequest = ({ brandId }) => ({
  params: { brandId },
  routeId: 'runtime-config.versions'
})

export const createRuntimeConfigSaveDraftRequest = ({
  brandId,
  runtimeConfig,
  templateId,
  version
}) => ({
  body: {
    brand_id: brandId,
    runtimeConfig,
    templateId,
    version
  },
  routeId: 'runtime-config.save-draft'
})

export const createRuntimeConfigRollbackRequest = ({ brandId, version }) => ({
  body: {
    brand_id: brandId,
    version
  },
  routeId: 'runtime-config.rollback'
})

export const createRuntimeConfigPublishRequest = ({ brandId, version }) => ({
  body: {
    brand_id: brandId,
    version
  },
  routeId: 'runtime-config.publish'
})

export const createCollectBatchRequest = ({ events }) => ({
  body: {
    events
  },
  routeId: 'events.collect-batch'
})

export { createWeChatAuthRequest }

export const handleHttpRequest = createDefaultHttpEntry()
