import { createDefaultHttpEntry } from './httpEntry.js'
import { createWeChatAuthRequest } from './authWechat.js'

export const HTTP_ROUTE_IDS = [
  'health.check',
  'auth.token.introspect',
  'auth.wechat.login',
  'runtime-config.get',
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

export { createWeChatAuthRequest }

export const handleHttpRequest = createDefaultHttpEntry()
