import { describe, expect, it, vi } from 'vitest'

import {
  FLOW_SESSION_ARCHIVE_KEY,
  createAiSessionArchiveEntry,
  mergeAiSessionArchive,
  readAiSessionArchive,
  writeAiSessionArchive
} from '../flowSessionArchive'

describe('flow session archive helpers', () => {
  it('builds a stable archived AI session entry', () => {
    expect(
      createAiSessionArchiveEntry({
        answers: {
          q1: '清爽解腻',
          q2: '居家独处',
          q3: '清幽雅致'
        },
        brandId: 'brand_001',
        result: {
          description: '适合轻盈花香调性。',
          userType: '雅客 · 清茗'
        },
        submittedAt: '2026-03-16T18:40:00Z'
      })
    ).toEqual({
      actorType: 'consumer',
      answers: {
        q1: '清爽解腻',
        q2: '居家独处',
        q3: '清幽雅致'
      },
      brandId: 'brand_001',
      openid: '',
      result: {
        description: '适合轻盈花香调性。',
        skus: [],
        userType: '雅客 · 清茗'
      },
      sessionId: 'ai_session_brand_001_2026-03-16T18:40:00Z',
      source: 'quiz',
      submittedAt: '2026-03-16T18:40:00Z'
    })
  })

  it('keeps only the latest archived sessions', () => {
    const nextSessions = mergeAiSessionArchive({
      entry: {
        sessionId: 'ai_session_latest'
      },
      limit: 2,
      sessions: [
        { sessionId: 'ai_session_old_1' },
        { sessionId: 'ai_session_old_2' }
      ]
    })

    expect(nextSessions).toEqual([
      { sessionId: 'ai_session_latest' },
      { sessionId: 'ai_session_old_1' }
    ])
  })

  it('reads and writes the session archive from storage', () => {
    const storage = {
      getItem: vi.fn(() => '[{"sessionId":"ai_session_1"}]'),
      setItem: vi.fn()
    }

    expect(readAiSessionArchive({ storage })).toEqual([
      {
        sessionId: 'ai_session_1'
      }
    ])

    writeAiSessionArchive({
      sessions: [
        {
          sessionId: 'ai_session_2'
        }
      ],
      storage
    })

    expect(storage.setItem).toHaveBeenCalledWith(
      FLOW_SESSION_ARCHIVE_KEY,
      '[{"sessionId":"ai_session_2"}]'
    )
  })
})
