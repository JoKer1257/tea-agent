import { describe, expect, it } from 'vitest'

import { createErrorEnvelope, createSuccessEnvelope } from '../responseEnvelope.js'

describe('http response envelope', () => {
  it('creates a stable success envelope', () => {
    expect(
      createSuccessEnvelope({
        data: {
          accepted: 1
        },
        meta: {
          actorType: 'consumer'
        },
        requestId: 'req_1',
        routeId: 'events.collect'
      })
    ).toEqual({
      data: {
        accepted: 1
      },
      meta: {
        actorType: 'consumer'
      },
      requestId: 'req_1',
      routeId: 'events.collect',
      success: true
    })
  })

  it('creates a stable error envelope', () => {
    expect(
      createErrorEnvelope({
        code: 'internal_error',
        meta: {
          actorType: 'anonymous'
        },
        requestId: 'req_internal_1',
        routeId: 'events.collect',
        status: 500
      })
    ).toEqual({
      error: {
        code: 'internal_error',
        message: 'Internal server error'
      },
      meta: {
        actorType: 'anonymous'
      },
      requestId: 'req_internal_1',
      routeId: 'events.collect',
      status: 500,
      success: false
    })
  })

  it('creates a stable not found error envelope', () => {
    expect(
      createErrorEnvelope({
        code: 'route_not_found',
        requestId: 'req_missing_1',
        routeId: 'unknown.route',
        status: 404
      })
    ).toEqual({
      error: {
        code: 'route_not_found',
        message: 'Route not found'
      },
      requestId: 'req_missing_1',
      routeId: 'unknown.route',
      status: 404,
      success: false
    })
  })
})
