import {
  createConsumerWechatAuthHeaders,
  readConsumerWechatAuthSession
} from './consumerWechatAuth.js'
import {
  ensureConsumerSession,
  readAiConversationSession,
  writeAiConversationSession
} from './consumerSessionBridge.js'

export const createConsumerAiSessionId = ({
  brandId,
  channel = 'quiz',
  userId
}) => `ai_session_${String(brandId)}_${channel}_${String(userId)}`

export const ensureConsumerAiRequestContext = ({
  brandId,
  channel = 'quiz',
  storage = globalThis.localStorage
}) => {
  const authSession = readConsumerWechatAuthSession({
    brandId,
    storage
  })
  const consumerSession = ensureConsumerSession({
    brandId,
    storage
  })
  const existingSessionId = readAiConversationSession({
    brandId,
    channel,
    storage
  })
  const sessionId =
    existingSessionId ||
    writeAiConversationSession({
      brandId,
      channel,
      sessionId: createConsumerAiSessionId({
        brandId,
        channel,
        userId: authSession?.userId ?? consumerSession.userId
      }),
      storage
    })

  return {
    actorType: authSession?.actorType ?? consumerSession.actorType,
    headers: createConsumerWechatAuthHeaders({
      brandId,
      storage
    }),
    openid: authSession?.openid ?? consumerSession.openid,
    sessionId,
    userId: authSession?.userId ?? consumerSession.userId
  }
}
