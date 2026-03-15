import { createCollectResponse } from './eventsCollect.js'
import { buildCollectBatchRecords, buildCollectRecord } from './eventsCollectHandler.js'
import { createWeChatAuthFlowResult } from './authWechatFlow.js'

const createHealthCheckHandler = () => ({ requestId }) => ({
  ok: true,
  requestId,
  status: 'ok'
})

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

const createAuthWechatLoginHandler = () => ({
  body,
  exchangedIdentity,
  identityStore,
  issuedToken
}) =>
  createWeChatAuthFlowResult({
    brandId: body.brand_id,
    code: body.code,
    exchangedIdentity,
    identityStore,
    issuedToken
  })

export const createHttpRouteRegistry = () => ({
  'health.check': createHealthCheckHandler(),
  'auth.wechat.login': createAuthWechatLoginHandler(),
  'events.collect': createCollectEndpoint(),
  'events.collect-batch': createCollectBatchEndpoint()
})
