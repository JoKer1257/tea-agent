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
          actorType: 'consumer',
          requestIdSource: 'provided',
          telemetry: {
            outcome: 'success'
          }
        },
        requestId: 'req_1',
        routeId: 'events.collect',
        trace: {
          handler: 'events.collect',
          requestId: 'req_1',
          routeId: 'events.collect'
        }
      })
    ).toEqual({
      data: {
        accepted: 1
      },
      meta: {
        actorType: 'consumer',
        requestIdSource: 'provided',
        telemetry: {
          outcome: 'success'
        }
      },
      requestId: 'req_1',
      routeId: 'events.collect',
      success: true,
      trace: {
        handler: 'events.collect',
        requestId: 'req_1',
        routeId: 'events.collect'
      }
    })
  })

  it('creates a stable error envelope', () => {
    expect(
      createErrorEnvelope({
        code: 'internal_error',
        meta: {
          actorType: 'anonymous',
          requestIdSource: 'provided',
          telemetry: {
            outcome: 'error'
          }
        },
        requestId: 'req_internal_1',
        routeId: 'events.collect',
        status: 500,
        trace: {
          handler: 'events.collect',
          requestId: 'req_internal_1',
          routeId: 'events.collect'
        }
      })
    ).toEqual({
      error: {
        code: 'internal_error',
        message: 'Internal server error'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          outcome: 'error'
        }
      },
      requestId: 'req_internal_1',
      routeId: 'events.collect',
      status: 500,
      success: false,
      trace: {
        handler: 'events.collect',
        requestId: 'req_internal_1',
        routeId: 'events.collect'
      }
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

  it('creates a stable invalid request envelope', () => {
    expect(
      createErrorEnvelope({
        code: 'invalid_request',
        meta: {
          actorType: 'anonymous',
          requestIdSource: 'generated'
        },
        requestId: 'req_bad_1',
        routeId: 'health.check',
        status: 400
      })
    ).toEqual({
      error: {
        code: 'invalid_request',
        message: 'Invalid request'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'generated'
      },
      requestId: 'req_bad_1',
      routeId: 'health.check',
      status: 400,
      success: false
    })
  })

  it('creates a stable unauthorized envelope', () => {
    expect(
      createErrorEnvelope({
        code: 'unauthorized',
        meta: {
          actorType: 'anonymous',
          requestIdSource: 'generated'
        },
        requestId: 'req_auth_1',
        routeId: 'auth.wechat.login',
        status: 401
      })
    ).toEqual({
      error: {
        code: 'unauthorized',
        message: 'Unauthorized'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'generated'
      },
      requestId: 'req_auth_1',
      routeId: 'auth.wechat.login',
      status: 401,
      success: false
    })
  })

  it('creates a stable forbidden envelope', () => {
    expect(
      createErrorEnvelope({
        code: 'forbidden',
        meta: {
          actorType: 'brand_member',
          requestIdSource: 'provided'
        },
        requestId: 'req_forbidden_1',
        routeId: 'events.collect',
        status: 403
      })
    ).toEqual({
      error: {
        code: 'forbidden',
        message: 'Forbidden'
      },
      meta: {
        actorType: 'brand_member',
        requestIdSource: 'provided'
      },
      requestId: 'req_forbidden_1',
      routeId: 'events.collect',
      status: 403,
      success: false
    })
  })
})
