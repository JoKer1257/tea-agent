import { createHttpRouteRegistry } from './routeRegistry.js'
import { createRequestContext } from './requestContext.js'
import { createErrorEnvelope, createSuccessEnvelope } from './responseEnvelope.js'

const createEnvelopeMeta = (context) => ({
  actorType: context.actorType ?? 'anonymous'
})

const normalizeRequestId = ({ requestId, routeId }) =>
  requestId ?? `req_${String(routeId ?? 'unknown').replace(/[^a-zA-Z0-9]+/g, '_')}_auto`

const mapHandlerError = (error) => {
  if (error instanceof TypeError) {
    return {
      code: 'invalid_request',
      status: 400
    }
  }

  return {
    code: 'internal_error',
    status: 500
  }
}

export const createHttpEntry = ({ registry }) => (request) => {
  const normalizedRequestId = normalizeRequestId(request)
  const normalizedRequest = {
    ...request,
    requestId: normalizedRequestId
  }
  const handler = registry[normalizedRequest.routeId]
  const context = createRequestContext(normalizedRequest)

  if (!handler) {
    return createErrorEnvelope({
      code: 'route_not_found',
      meta: createEnvelopeMeta(context),
      requestId: normalizedRequestId,
      routeId: normalizedRequest.routeId,
      status: 404
    })
  }

  try {
    return createSuccessEnvelope({
      data: handler({
        ...normalizedRequest,
        context
      }),
      meta: createEnvelopeMeta(context),
      requestId: normalizedRequestId,
      routeId: normalizedRequest.routeId
    })
  } catch (error) {
    const mappedError = mapHandlerError(error)

    return createErrorEnvelope({
      code: mappedError.code,
      meta: createEnvelopeMeta(context),
      requestId: normalizedRequestId,
      routeId: normalizedRequest.routeId,
      status: mappedError.status
    })
  }
}

export const createDefaultHttpEntry = () =>
  createHttpEntry({
    registry: createHttpRouteRegistry()
  })
