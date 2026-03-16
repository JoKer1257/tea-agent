const createConsumerSessionStorageKey = (brandId) => `tea_consumer_session:${String(brandId)}`
const createAiConversationStorageKey = ({ brandId, channel = 'ai' }) =>
  `tea_ai_conversation:${String(brandId)}:${channel}`

const parseJson = (value) => {
  if (!value) {
    return null
  }

  try {
    return JSON.parse(value)
  } catch (_error) {
    return null
  }
}

export const createDevConsumerSession = ({ brandId }) => ({
  actorType: 'consumer',
  brandId: String(brandId),
  openid: `dev_openid_${String(brandId)}`,
  subject: `usr_dev_${String(brandId)}`,
  userId: `usr_dev_${String(brandId)}`
})

export const readConsumerSession = ({
  brandId,
  storage = globalThis.localStorage
}) =>
  parseJson(storage?.getItem?.(createConsumerSessionStorageKey(brandId))) ??
  null

export const ensureConsumerSession = ({
  brandId,
  storage = globalThis.localStorage
}) => {
  const existing = readConsumerSession({
    brandId,
    storage
  })

  if (existing) {
    return existing
  }

  const session = createDevConsumerSession({
    brandId
  })
  storage?.setItem?.(createConsumerSessionStorageKey(brandId), JSON.stringify(session))
  return session
}

export const readAiConversationSession = ({
  brandId,
  channel = 'ai',
  storage = globalThis.localStorage
}) => storage?.getItem?.(createAiConversationStorageKey({ brandId, channel })) ?? ''

export const writeAiConversationSession = ({
  brandId,
  channel = 'ai',
  sessionId,
  storage = globalThis.localStorage
}) => {
  if (!sessionId) {
    return ''
  }

  storage?.setItem?.(createAiConversationStorageKey({ brandId, channel }), sessionId)
  return sessionId
}
