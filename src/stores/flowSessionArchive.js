export const FLOW_SESSION_ARCHIVE_KEY = 'tea_agent_ai_sessions'

export const createAiSessionArchiveEntry = ({
  actorType = 'consumer',
  answers = {},
  brandId,
  openid = '',
  result = {},
  sessionId,
  source = 'quiz',
  submittedAt = new Date().toISOString()
}) => ({
  actorType,
  answers: {
    q1: answers.q1 ?? '',
    q2: answers.q2 ?? '',
    q3: answers.q3 ?? ''
  },
  brandId: String(brandId),
  openid,
  result: {
    description: result.description ?? '',
    skus: Array.isArray(result.skus) ? result.skus : [],
    userType: result.userType ?? ''
  },
  sessionId: sessionId ?? `ai_session_${String(brandId)}_${submittedAt}`,
  source,
  submittedAt
})

export const mergeAiSessionArchive = ({
  entry,
  limit = 6,
  sessions = []
}) => [entry, ...sessions.filter((session) => session.sessionId !== entry.sessionId)].slice(0, limit)

export const readAiSessionArchive = ({
  storage = globalThis.localStorage
} = {}) => {
  if (!storage) {
    return []
  }

  const payload = storage.getItem(FLOW_SESSION_ARCHIVE_KEY)
  if (!payload) {
    return []
  }

  try {
    const parsed = JSON.parse(payload)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export const writeAiSessionArchive = ({
  sessions = [],
  storage = globalThis.localStorage
} = {}) => {
  if (!storage) {
    return sessions
  }

  storage.setItem(FLOW_SESSION_ARCHIVE_KEY, JSON.stringify(sessions))
  return sessions
}
