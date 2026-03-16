import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import { useFlowStore } from '../flow'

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

    store.setAnswer('q1', '清爽解腻')
    store.setAnswer('q2', '案牍劳形之时')
    store.setAnswer('q3', '清幽雅致')

    await expect(
      store.submitQuizToAi('brand_001', {
        client: {
          post: vi.fn(async () => ({
            data: {
              description: '轻盈花香，适合清雅心境。',
              userType: '雅客 · 清茗'
            }
          }))
        },
        storage
      })
    ).resolves.toBe(true)

    expect(store.aiResult.userType).toBe('雅客 · 清茗')
    expect(store.aiSessions).toHaveLength(1)
    expect(store.aiSessions[0].brandId).toBe('brand_001')
    expect(storage.setItem).toHaveBeenCalledTimes(1)
  })

  it('archives the fallback result when the AI request fails', async () => {
    const store = useFlowStore()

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
  })
})
