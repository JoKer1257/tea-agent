const SUPPORTED_EVENT_NAMES = [
  'scan',
  'page_view',
  'quiz_start',
  'quiz_submit',
  'quiz_complete',
  'ai_chat',
  'ai_reply',
  'lottery_draw',
  'phone_bind',
  'coupon_use',
  'coupon_claim'
]

const EVENT_BATCH_LIMIT = 20

export const createCollectHttpInput = ({ brandId, event, userId }) => ({
  body: {
    brand_id: brandId,
    event,
    user_id: userId
  }
})

export const createCollectBatchHttpInput = ({ brandId, events, userId }) => ({
  body: {
    brand_id: brandId,
    events,
    user_id: userId
  }
})

export const validateCollectEventName = (eventName) =>
  SUPPORTED_EVENT_NAMES.includes(eventName)
    ? { valid: true }
    : { valid: false, reason: 'unsupported_event' }

export const validateCollectBatchSize = (events) =>
  events.length <= EVENT_BATCH_LIMIT
    ? { valid: true }
    : { valid: false, reason: 'batch_limit_exceeded' }

export const createCollectResponse = ({ accepted, requestId }) => ({
  accepted,
  requestId,
  status: 'accepted'
})
