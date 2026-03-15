import { createHttpRouteRegistry } from './routeRegistry.js'
import { createRequestContext } from './requestContext.js'
import { createErrorEnvelope, createSuccessEnvelope } from './responseEnvelope.js'

export const createHttpEntry = ({ registry }) => (request) => {
  const handler = registry[request.routeId]

  if (!handler) {
    return createErrorEnvelope({
      code: 'route_not_found',
      requestId: request.requestId,
      routeId: request.routeId,
      status: 404
    })
  }

  return createSuccessEnvelope({
    data: handler({
      ...request,
      context: createRequestContext(request)
    }),
    requestId: request.requestId,
    routeId: request.routeId
  })
}

export const createDefaultHttpEntry = () =>
  createHttpEntry({
    registry: createHttpRouteRegistry()
  })
