import { createHttpRouteRegistry } from './routeRegistry.js'
import { createRequestContext } from './requestContext.js'

export const createHttpEntry = ({ registry }) => (request) => {
  const handler = registry[request.routeId]

  if (!handler) {
    return {
      error: 'route_not_found',
      requestId: request.requestId,
      routeId: request.routeId,
      status: 404
    }
  }

  return handler({
    ...request,
    context: createRequestContext(request)
  })
}

export const createDefaultHttpEntry = () =>
  createHttpEntry({
    registry: createHttpRouteRegistry()
  })
