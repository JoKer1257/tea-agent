import { createHttpRouteRegistry } from './routeRegistry.js'
import { createRequestContext } from './requestContext.js'
import { createErrorEnvelope, createSuccessEnvelope } from './responseEnvelope.js'

const createEnvelopeMeta = (context, requestIdSource, outcome) => ({
  actorType: context.actorType ?? 'anonymous',
  requestIdSource,
  telemetry: {
    durationMs: context.durationMs ?? 0,
    outcome
  }
})

const createTrace = ({ requestId, routeId }) => ({
  handler: routeId,
  requestId,
  routeId
})

const normalizeRequestId = ({ requestId, routeId }) =>
  requestId ?? `req_${String(routeId ?? 'unknown').replace(/[^a-zA-Z0-9]+/g, '_')}_auto`

const mapHandlerError = (error) => {
  if (error && typeof error === 'object' && 'code' in error && 'status' in error) {
    return {
      code: error.code,
      hint: error.hint,
      message: error.message,
      status: error.status
    }
  }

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

export const createHttpEntry = ({ registry }) => async (request) => {
  const normalizedRequestId = normalizeRequestId(request)
  const requestIdSource = request.requestId ? 'provided' : 'generated'
  const normalizedRequest = {
    ...request,
    requestId: normalizedRequestId
  }
  const handler = registry[normalizedRequest.routeId]
  const context = createRequestContext(normalizedRequest)
  context.durationMs = normalizedRequest.durationMs ?? 0

  if (!handler) {
    return createErrorEnvelope({
      code: 'route_not_found',
      meta: createEnvelopeMeta(context, requestIdSource, 'error'),
      requestId: normalizedRequestId,
      routeId: normalizedRequest.routeId,
      status: 404,
      trace: createTrace({
        requestId: normalizedRequestId,
        routeId: normalizedRequest.routeId
      })
    })
  }

  try {
    return createSuccessEnvelope({
      data: await handler({
        ...normalizedRequest,
        context
      }),
      meta: createEnvelopeMeta(context, requestIdSource, 'success'),
      requestId: normalizedRequestId,
      routeId: normalizedRequest.routeId,
      trace: createTrace({
        requestId: normalizedRequestId,
        routeId: normalizedRequest.routeId
      })
    })
  } catch (error) {
    const mappedError = mapHandlerError(error)

    return createErrorEnvelope({
      code: mappedError.code,
      hint: mappedError.hint,
      meta: createEnvelopeMeta(context, requestIdSource, 'error'),
      message: mappedError.message,
      requestId: normalizedRequestId,
      routeId: normalizedRequest.routeId,
      status: mappedError.status,
      trace: createTrace({
        requestId: normalizedRequestId,
        routeId: normalizedRequest.routeId
      })
    })
  }
}

export const createDefaultHttpEntry = () =>
  createHttpEntry({
    registry: createHttpRouteRegistry()
  })
