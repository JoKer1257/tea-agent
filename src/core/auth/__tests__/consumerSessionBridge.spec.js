import { describe, expect, it, vi } from 'vitest'

import {
  ensureConsumerSession,
  readAiConversationSession,
  writeAiConversationSession
} from '../consumerSessionBridge'

describe('consumer session bridge', () => {
  it('creates and persists a stable dev consumer identity per brand', () => {
    const storage = {
      getItem: vi.fn(() => null),
      setItem: vi.fn()
    }

    const session = ensureConsumerSession({
      brandId: 'brand_001',
      storage
    })

    expect(session).toEqual({
      actorType: 'consumer',
      brandId: 'brand_001',
      openid: 'dev_openid_brand_001',
      subject: 'usr_dev_brand_001',
      userId: 'usr_dev_brand_001'
    })
    expect(storage.setItem).toHaveBeenCalledTimes(1)
  })

  it('round-trips ai conversation session ids through storage', () => {
    const state = new Map()
    const storage = {
      getItem: vi.fn((key) => state.get(key) ?? null),
      setItem: vi.fn((key, value) => {
        state.set(key, value)
      })
    }

    writeAiConversationSession({
      brandId: 'brand_001',
      channel: 'ai',
      sessionId: 'session_123',
      storage
    })

    expect(
      readAiConversationSession({
        brandId: 'brand_001',
        channel: 'ai',
        storage
      })
    ).toBe('session_123')
  })
})
