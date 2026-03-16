import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

vi.mock('../../core/events/runtimeEventTracker', () => ({
  createRuntimePageEventTracker: () => ({
    trackBusinessEvent: vi.fn(async () => ({
      sent: 1
    }))
  })
}))

import { useFlowStore } from '../flow'
import * as consumerAiAuthSession from '../../core/auth/consumerAiAuthSession'

describe('flow store AI session loop', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('archives a successful quiz analysis into local session history', async () => {
    const store = useFlowStore()
    const storage = {
      getItem: vi.fn(() => null),
      setItem: vi.fn()
    }
    vi.spyOn(consumerAiAuthSession, 'ensureConsumerAiRequestContext').mockReturnValue({
      actorType: 'consumer',
      headers: {
        Authorization: 'Bearer jwt_demo'
      },
      openid: 'wx_openid_brand_001_demo',
      sessionId: 'ai_session_brand_001_quiz_usr_brand_001',
      userId: 'usr_brand_001'
    })
    const post = vi.fn(async () => ({
      data: {
        description: '轻盈花香，适合清雅心境。',
        userType: '雅客 · 清茗'
      }
    }))

    store.setAnswer('q1', '清爽解腻')
    store.setAnswer('q2', '案牍劳形之时')
    store.setAnswer('q3', '清幽雅致')

    await expect(
      store.submitQuizToAi('brand_001', {
        client: {
          post
        },
        storage
      })
    ).resolves.toBe(true)

    expect(store.aiResult.userType).toBe('雅客 · 清茗')
    expect(store.aiSessions).toHaveLength(1)
    expect(store.aiSessions[0].brandId).toBe('brand_001')
    expect(store.aiSessions[0].sessionId).toBe('ai_session_brand_001_quiz_usr_brand_001')
    expect(storage.setItem).toHaveBeenCalledTimes(1)
    expect(post).toHaveBeenCalledWith(
      '/ai/analyze-taste',
      expect.objectContaining({
        brand_id: 'brand_001',
        openid: 'wx_openid_brand_001_demo',
        session_id: 'ai_session_brand_001_quiz_usr_brand_001',
        user_id: 'usr_brand_001'
      }),
      {
        headers: {
          Authorization: 'Bearer jwt_demo'
        }
      }
    )
  })

  it('archives the fallback result when the AI request fails', async () => {
    const store = useFlowStore()
    vi.spyOn(consumerAiAuthSession, 'ensureConsumerAiRequestContext').mockReturnValue({
      actorType: 'consumer',
      headers: {
        Authorization: 'Bearer jwt_demo_2'
      },
      openid: 'wx_openid_brand_002_demo',
      sessionId: 'ai_session_brand_002_quiz_usr_brand_002',
      userId: 'usr_brand_002'
    })

    await expect(
      store.submitQuizToAi('brand_002', {
        client: {
          post: vi.fn(async () => {
            throw new Error('network down')
          })
        },
        storage: {
          getItem: vi.fn(() => null),
          setItem: vi.fn()
        }
      })
    ).resolves.toBe(false)

    expect(store.aiResult.userType).toBe('雅客 · 清茗')
    expect(store.aiSessions).toHaveLength(1)
    expect(store.aiSessions[0].brandId).toBe('brand_002')
    expect(store.aiSessions[0].sessionId).toBe('ai_session_brand_002_quiz_usr_brand_002')
  })
})
