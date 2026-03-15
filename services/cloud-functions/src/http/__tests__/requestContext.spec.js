import { describe, expect, it } from 'vitest'

import { createRequestContext } from '../requestContext.js'

describe('request context helper', () => {
  it('normalizes route, actor, brand, and request ids from the incoming request', () => {
    expect(
      createRequestContext({
        requestId: 'req_1',
        routeId: 'events.collect',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      actorType: 'consumer',
      brandId: 'brand_001',
      requestId: 'req_1',
      routeId: 'events.collect',
      subject: 'usr_1'
    })
  })
})
