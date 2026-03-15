const ERROR_MESSAGES = {
  route_not_found: 'Route not found'
}

export const createSuccessEnvelope = ({ data, requestId, routeId }) => ({
  data,
  requestId,
  routeId,
  success: true
})

export const createErrorEnvelope = ({ code, requestId, routeId, status }) => ({
  error: {
    code,
    message: ERROR_MESSAGES[code] ?? 'Unexpected error'
  },
  requestId,
  routeId,
  status,
  success: false
})
