const toIsoDate = (timestamp) => timestamp.slice(0, 10)

const toHour = (timestamp) => new Date(timestamp).getUTCHours()

export const validateCollectOwnership = ({ body = {}, tokenPayload = {} }) =>
  body.brand_id === tokenPayload.brand_id
    ? { valid: true }
    : { valid: false, reason: 'brand_scope_mismatch' }

export const buildCollectRecord = ({
  body = {},
  now,
  requestId,
  tokenPayload = {}
}) => ({
  brand_id: tokenPayload.brand_id ?? body.brand_id,
  client_id: body.client_id,
  date: toIsoDate(body.timestamp),
  event: body.event,
  hour: toHour(body.timestamp),
  properties: body.properties ?? {},
  request_id: requestId,
  server_timestamp: now,
  timestamp: body.timestamp,
  user_id: tokenPayload.sub
})

export const buildCollectBatchRecords = ({
  body = {},
  now,
  requestId,
  tokenPayload = {}
}) =>
  (body.events ?? []).map((eventBody) =>
    buildCollectRecord({
      body: {
        ...eventBody,
        brand_id: tokenPayload.brand_id
      },
      now,
      requestId,
      tokenPayload
    })
  )
