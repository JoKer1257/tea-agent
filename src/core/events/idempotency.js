export const EVENT_BATCH_LIMIT = 20

export const EVENT_NAME_WHITELIST = [
  'scan',
  'page_view',
  'quiz_start',
  'quiz_complete',
  'ai_chat',
  'lottery_draw',
  'phone_bind',
  'coupon_use'
]

const IDP_TTLS = {
  failed: 60,
  succeeded: 600
}

export const createIdempotencyCacheKey = ({ idempotencyKey, userId }) =>
  `idempotency:${userId}:${idempotencyKey}`

export const buildIdempotencyRecord = ({ response, status }) => ({
  response,
  status,
  ttlSeconds: IDP_TTLS[status] ?? IDP_TTLS.failed
})

export const isTrackedEventAllowed = (eventName) =>
  EVENT_NAME_WHITELIST.includes(eventName)

export const isEventBatchWithinLimit = (events) => events.length <= EVENT_BATCH_LIMIT

export const buildEventBatch = ({ brandId, events, userId }) => ({
  brand_id: brandId,
  events,
  user_id: userId
})
