import { describe, expect, it } from 'vitest'

import { createDefaultHttpEntry, createHttpEntry } from '../httpEntry.js'

describe('http entry binding', () => {
  it('dispatches a route id into the provided registry', async () => {
    const entry = createHttpEntry({
      registry: {
        'health.check': ({ requestId }) => ({ ok: true, requestId })
      }
    })

    expect(
      await entry({
        requestId: 'req_health_1',
        routeId: 'health.check'
      })
    ).toEqual({
      data: {
        ok: true,
        requestId: 'req_health_1'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_health_1',
      routeId: 'health.check',
      success: true,
      trace: {
        handler: 'health.check',
        requestId: 'req_health_1',
        routeId: 'health.check'
      }
    })
  })

  it('generates a fallback request id when requestId is missing', async () => {
    const entry = createHttpEntry({
      registry: {
        'health.check': ({ requestId }) => ({ ok: true, requestId })
      }
    })

    expect(
      await entry({
        routeId: 'health.check'
      })
    ).toEqual({
      data: {
        ok: true,
        requestId: 'req_health_check_auto'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'generated',
        telemetry: {
          durationMs: 0,
          outcome: 'success'
        }
      },
      requestId: 'req_health_check_auto',
      routeId: 'health.check',
      success: true,
      trace: {
        handler: 'health.check',
        requestId: 'req_health_check_auto',
        routeId: 'health.check'
      }
    })
  })

  it('returns a stable not found response for unknown routes', async () => {
    const entry = createHttpEntry({ registry: {} })

    expect(
      await entry({
        requestId: 'req_missing_1',
        routeId: 'unknown.route'
      })
    ).toEqual({
      error: {
        code: 'route_not_found',
        message: 'Route not found'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'error'
        }
      },
      requestId: 'req_missing_1',
      routeId: 'unknown.route',
      success: false,
      status: 404,
      trace: {
        handler: 'unknown.route',
        requestId: 'req_missing_1',
        routeId: 'unknown.route'
      }
    })
  })

  it('uses the default route registry for event collection routes', async () => {
    const entry = createDefaultHttpEntry()

    expect(
      await entry({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        routeId: 'events.collect',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      data: {
        accepted: 1,
        requestId: 'req_1',
        status: 'accepted'
      },
      meta: {
        actorType: 'consumer',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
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

  it('maps thrown handler errors into a stable internal error envelope', async () => {
    const entry = createHttpEntry({
      registry: {
        'health.check': () => {
          throw new Error('boom')
        }
      }
    })

    expect(
      await entry({
        requestId: 'req_fail_1',
        routeId: 'health.check'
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
          durationMs: 0,
          outcome: 'error'
        }
      },
      requestId: 'req_fail_1',
      routeId: 'health.check',
      status: 500,
      success: false,
      trace: {
        handler: 'health.check',
        requestId: 'req_fail_1',
        routeId: 'health.check'
      }
    })
  })

  it('maps type errors into invalid request envelopes', async () => {
    const entry = createHttpEntry({
      registry: {
        'health.check': () => {
          throw new TypeError('missing payload')
        }
      }
    })

    expect(
      await entry({
        routeId: 'health.check'
      })
    ).toEqual({
      error: {
        code: 'invalid_request',
        message: 'Invalid request'
      },
      meta: {
        actorType: 'anonymous',
        requestIdSource: 'generated',
        telemetry: {
          durationMs: 0,
          outcome: 'error'
        }
      },
      requestId: 'req_health_check_auto',
      routeId: 'health.check',
      status: 400,
      success: false,
      trace: {
        handler: 'health.check',
        requestId: 'req_health_check_auto',
        routeId: 'health.check'
      }
    })
  })

  it('maps explicit auth errors into stable envelopes', async () => {
    const entry = createHttpEntry({
      registry: {
        'health.check': () => {
          throw {
            code: 'forbidden',
            status: 403
          }
        }
      }
    })

    expect(
      await entry({
        requestId: 'req_forbidden_1',
        routeId: 'health.check',
        tokenPayload: {
          actor_type: 'brand_member'
        }
      })
    ).toEqual({
      error: {
        code: 'forbidden',
        message: 'Forbidden'
      },
      meta: {
        actorType: 'brand_member',
        requestIdSource: 'provided',
        telemetry: {
          durationMs: 0,
          outcome: 'error'
        }
      },
      requestId: 'req_forbidden_1',
      routeId: 'health.check',
      status: 403,
      success: false,
      trace: {
        handler: 'health.check',
        requestId: 'req_forbidden_1',
        routeId: 'health.check'
      }
    })
  })
})
