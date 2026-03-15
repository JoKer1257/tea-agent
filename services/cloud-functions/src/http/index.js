export const HTTP_ROUTE_IDS = [
  'health.check',
  'auth.token.introspect',
  'runtime-config.get',
  'events.collect',
  'events.collect-batch'
]

export const createRuntimeConfigRequest = ({ brandId, preview = false, version }) => ({
  params: { brandId },
  query: {
    preview,
    version
  },
  routeId: 'runtime-config.get'
})

export const createCollectRequest = ({ brandId, event }) => ({
  body: {
    brand_id: brandId,
    event
  },
  routeId: 'events.collect'
})

export const createCollectBatchRequest = ({ events }) => ({
  body: {
    events
  },
  routeId: 'events.collect-batch'
})
