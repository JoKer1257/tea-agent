import { createCollectResponse } from './eventsCollect.js'
import { buildCollectBatchRecords, buildCollectRecord } from './eventsCollectHandler.js'
import { createWeChatAuthFlowResult } from './authWechatFlow.js'
import { assertBrandPreviewAccess } from '../../../../src/core/auth/previewAccess.js'
import {
  buildMockPreviewRuntimeConfig,
  createPreviewRuntimeConfigServiceResponse
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'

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

const createRuntimeConfigHandler = () => ({ params = {}, query = {}, tokenPayload = {} }) => {
  const brandId = params.brandId ?? 'brand_unknown'
  const draftVersion = Number(query.version ?? 1)

  if (query.preview) {
    assertBrandPreviewAccess({
      actorType: tokenPayload.actor_type,
      requestedBrandId: brandId,
      tokenBrandId: tokenPayload.brand_id
    })
  }

  const mockPayload = buildMockPreviewRuntimeConfig({
    brandName: `${brandId} 示例品牌`,
    slogan: '品牌预览骨架已连接',
    templateId: `preview-${brandId}`
  })

  return createPreviewRuntimeConfigServiceResponse({
    draftVersion,
    runtimeConfig: mockPayload.runtimeConfig,
    templateId: mockPayload.templateId
  })
}

export const createHttpRouteRegistry = () => ({
  'health.check': createHealthCheckHandler(),
  'auth.wechat.login': createAuthWechatLoginHandler(),
  'runtime-config.get': createRuntimeConfigHandler(),
  'events.collect': createCollectEndpoint(),
  'events.collect-batch': createCollectBatchEndpoint()
})
