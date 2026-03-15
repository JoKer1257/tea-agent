import { createHttpRouteRegistry } from './routeRegistry.js'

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

  return handler(request)
}

export const createDefaultHttpEntry = () =>
  createHttpEntry({
    registry: createHttpRouteRegistry()
  })
