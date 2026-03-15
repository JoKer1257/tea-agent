import { createCollectResponse } from './eventsCollect.js'
import { buildCollectBatchRecords, buildCollectRecord } from './eventsCollectHandler.js'
import { createWeChatAuthFlowResult } from './authWechatFlow.js'
import { assertBrandPreviewAccess } from '../../../../src/core/auth/previewAccess.js'
import { createPreviewRuntimeConfigProvider } from './runtimeConfigProvider.js'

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

const createRuntimeConfigHandler =
  ({ loadPreviewRuntimeConfig }) =>
  async ({ params = {}, query = {}, tokenPayload = {} }) => {
    const brandId = params.brandId ?? 'brand_unknown'
    const draftVersion = Number(query.version ?? 1)
    const sourceMode = query.sourceMode ?? (query.preview ? 'draft' : 'published')

    if (query.preview) {
      assertBrandPreviewAccess({
        actorType: tokenPayload.actor_type,
        requestedBrandId: brandId,
      tokenBrandId: tokenPayload.brand_id
    })
    }

    const response = await loadPreviewRuntimeConfig({
      brandId,
      draftVersion,
      preview: Boolean(query.preview),
      sourceMode
    })

    return {
      ...response,
      providerMeta: response.providerMeta
        ? {
            ...response.providerMeta,
            sourceMode: response.providerMeta.sourceMode ?? sourceMode
          }
        : undefined,
      sourceMode: response.sourceMode ?? sourceMode
    }
  }

export const createHttpRouteRegistry = ({
  loadPreviewRuntimeConfig = createPreviewRuntimeConfigProvider()
} = {}) => ({
  'health.check': createHealthCheckHandler(),
  'auth.wechat.login': createAuthWechatLoginHandler(),
  'runtime-config.get': createRuntimeConfigHandler({
    loadPreviewRuntimeConfig
  }),
  'events.collect': createCollectEndpoint(),
  'events.collect-batch': createCollectBatchEndpoint()
})
