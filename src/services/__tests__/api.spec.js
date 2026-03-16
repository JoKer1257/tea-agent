import { beforeEach, describe, expect, it, vi } from 'vitest'

import { fetchWithAuth } from '../api'

describe('api service auth bridge', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('attaches the active consumer token to authenticated requests', async () => {
    localStorage.setItem(
      'tea_consumer_auth:active',
      JSON.stringify({
        actorType: 'consumer',
        brandId: 'brand_001',
        token: 'jwt_demo'
      })
    )

    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true
    })

    await fetchWithAuth('/demo')

    expect(fetchSpy).toHaveBeenCalledWith('/api/v1/demo', {
      credentials: 'include',
      headers: {
        Authorization: 'Bearer jwt_demo',
        'Content-Type': 'application/json'
      }
    })
  })
})
