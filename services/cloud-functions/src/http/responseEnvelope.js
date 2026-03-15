const ERROR_MESSAGES = {
  forbidden: 'Forbidden',
  invalid_request: 'Invalid request',
  internal_error: 'Internal server error',
  route_not_found: 'Route not found',
  unauthorized: 'Unauthorized'
}

export const createSuccessEnvelope = ({ data, meta, requestId, routeId }) => ({
  data,
  ...(typeof meta === 'undefined' ? {} : { meta }),
  requestId,
  routeId,
  success: true
})

export const createErrorEnvelope = ({ code, meta, requestId, routeId, status }) => ({
  error: {
    code,
    message: ERROR_MESSAGES[code] ?? 'Unexpected error'
  },
  ...(typeof meta === 'undefined' ? {} : { meta }),
  requestId,
  routeId,
  status,
  success: false
})
