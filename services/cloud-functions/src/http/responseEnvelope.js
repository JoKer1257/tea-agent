const ERROR_MESSAGES = {
  forbidden: 'Forbidden',
  invalid_request: 'Invalid request',
  internal_error: 'Internal server error',
  route_not_found: 'Route not found',
  unauthorized: 'Unauthorized'
}

export const createSuccessEnvelope = ({ data, meta, requestId, routeId, trace }) => ({
  data,
  ...(typeof meta === 'undefined' ? {} : { meta }),
  requestId,
  routeId,
  success: true,
  ...(typeof trace === 'undefined' ? {} : { trace })
})

export const createErrorEnvelope = ({ code, meta, requestId, routeId, status, trace }) => ({
  error: {
    code,
    message: ERROR_MESSAGES[code] ?? 'Unexpected error'
  },
  ...(typeof meta === 'undefined' ? {} : { meta }),
  requestId,
  routeId,
  status,
  success: false,
  ...(typeof trace === 'undefined' ? {} : { trace })
})
