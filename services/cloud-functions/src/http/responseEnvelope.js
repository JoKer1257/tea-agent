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

export const createErrorEnvelope = ({
  code,
  hint,
  message,
  meta,
  requestId,
  routeId,
  status,
  trace
}) => ({
  error: {
    code,
    ...(typeof hint === 'undefined' ? {} : { hint }),
    message: message ?? ERROR_MESSAGES[code] ?? 'Unexpected error'
  },
  ...(typeof meta === 'undefined' ? {} : { meta }),
  requestId,
  routeId,
  status,
  success: false,
  ...(typeof trace === 'undefined' ? {} : { trace })
})
