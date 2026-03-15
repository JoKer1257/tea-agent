import { createCollectResponse } from './eventsCollect.js'
import { buildCollectBatchRecords, buildCollectRecord } from './eventsCollectHandler.js'

const createCollectEndpoint = () => ({ body, now, requestId, tokenPayload }) => {
  buildCollectRecord({
    body,
    now,
    requestId,
    tokenPayload
  })

  return createCollectResponse({
    accepted: 1,
    requestId
  })
}

const createCollectBatchEndpoint = () => ({ body, now, requestId, tokenPayload }) => {
  const records = buildCollectBatchRecords({
    body,
    now,
    requestId,
    tokenPayload
  })

  return createCollectResponse({
    accepted: records.length,
    requestId
  })
}

export const createHttpRouteRegistry = () => ({
  'events.collect': createCollectEndpoint(),
  'events.collect-batch': createCollectBatchEndpoint()
})
