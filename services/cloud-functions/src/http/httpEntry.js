import { createHttpRouteRegistry } from './routeRegistry.js'
import { createRequestContext } from './requestContext.js'
import { createErrorEnvelope, createSuccessEnvelope } from './responseEnvelope.js'

const createEnvelopeMeta = (context) => ({
  actorType: context.actorType ?? 'anonymous'
})

export const createHttpEntry = ({ registry }) => (request) => {
  const handler = registry[request.routeId]
  const context = createRequestContext(request)

  if (!handler) {
    return createErrorEnvelope({
      code: 'route_not_found',
      meta: createEnvelopeMeta(context),
      requestId: request.requestId,
      routeId: request.routeId,
      status: 404
    })
  }

  try {
    return createSuccessEnvelope({
      data: handler({
        ...request,
        context
      }),
      meta: createEnvelopeMeta(context),
      requestId: request.requestId,
      routeId: request.routeId
    })
  } catch {
    return createErrorEnvelope({
      code: 'internal_error',
      meta: createEnvelopeMeta(context),
      requestId: request.requestId,
      routeId: request.routeId,
      status: 500
    })
  }
}

export const createDefaultHttpEntry = () =>
  createHttpEntry({
    registry: createHttpRouteRegistry()
  })
