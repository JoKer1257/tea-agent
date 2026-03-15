const ERROR_MESSAGES = {
  internal_error: 'Internal server error',
  route_not_found: 'Route not found'
}

export const createSuccessEnvelope = ({ data, meta, requestId, routeId }) => ({
  data,
  meta,
  requestId,
  routeId,
  success: true
})

export const createErrorEnvelope = ({ code, meta, requestId, routeId, status }) => ({
  error: {
    code,
    message: ERROR_MESSAGES[code] ?? 'Unexpected error'
  },
  meta,
  requestId,
  routeId,
  status,
  success: false
})
