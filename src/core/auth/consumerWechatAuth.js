import { createWeChatAuthRequest } from '../../../services/cloud-functions/src/http/authWechat.js'
import { handleHttpRequest } from '../../../services/cloud-functions/src/http/index.js'

const ACTIVE_CONSUMER_AUTH_KEY = 'tea_consumer_auth:active'
const createConsumerAuthStorageKey = (brandId) => `tea_consumer_auth:${String(brandId)}`
const createConsumerSessionStorageKey = (brandId) => `tea_consumer_session:${String(brandId)}`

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

export const normalizeConsumerWechatAuthSession = ({
  brandId,
  code,
  payload
}) => ({
  actorType: payload.actor_type,
  brandId: payload.brand_id ?? brandId,
  expiresIn: payload.expires_in,
  openid: `wx_openid_${String(brandId)}_${String(code)}`,
  token: payload.token,
  userId: payload.user_id
})

export const readConsumerWechatAuthSession = ({
  brandId,
  storage = globalThis.localStorage
} = {}) => {
  if (brandId) {
    return parseJson(storage?.getItem?.(createConsumerAuthStorageKey(brandId)))
  }

  return parseJson(storage?.getItem?.(ACTIVE_CONSUMER_AUTH_KEY))
}

export const createConsumerWechatAuthHeaders = ({
  brandId,
  storage = globalThis.localStorage
} = {}) => {
  const session = readConsumerWechatAuthSession({
    brandId,
    storage
  })

  return session?.token
    ? {
        Authorization: `Bearer ${session.token}`
      }
    : {}
}

export const clearConsumerWechatAuthSession = ({
  brandId,
  storage = globalThis.localStorage
} = {}) => {
  const activeSession = readConsumerWechatAuthSession({
    storage
  })

  if (brandId) {
    storage?.removeItem?.(createConsumerAuthStorageKey(brandId))
    storage?.removeItem?.(createConsumerSessionStorageKey(brandId))
  }

  if (!brandId || activeSession?.brandId === brandId) {
    storage?.removeItem?.(ACTIVE_CONSUMER_AUTH_KEY)
    storage?.removeItem?.('userInfo')
    storage?.removeItem?.('openid')
  }
}

export const persistConsumerWechatAuthSession = ({
  authSession,
  storage = globalThis.localStorage
}) => {
  storage?.setItem?.(createConsumerAuthStorageKey(authSession.brandId), JSON.stringify(authSession))
  storage?.setItem?.(ACTIVE_CONSUMER_AUTH_KEY, JSON.stringify(authSession))
  storage?.setItem?.(
    createConsumerSessionStorageKey(authSession.brandId),
    JSON.stringify({
      actorType: 'consumer',
      brandId: authSession.brandId,
      openid: authSession.openid,
      subject: authSession.userId,
      userId: authSession.userId
    })
  )
  storage?.setItem?.(
    'userInfo',
    JSON.stringify({
      actorType: authSession.actorType,
      brandId: authSession.brandId,
      userId: authSession.userId
    })
  )
  storage?.setItem?.('openid', authSession.openid)

  return authSession
}

const requestConsumerWechatLogin = async ({ brandId, code }) => {
  const envelope = await handleHttpRequest({
    ...createWeChatAuthRequest({
      brandId,
      code
    }),
    exchangedIdentity: {
      openid: `openid_${String(brandId)}_${String(code)}`,
      unionid: `union_${String(brandId)}`
    },
    identityStore: {
      unionids: {
        [`union_${String(brandId)}`]: `usr_${String(brandId)}`
      }
    },
    issuedToken: `jwt_${String(brandId)}_${String(code)}`
  })

  return envelope.data
}

export const loginConsumerWithWechatCode = async ({
  brandId,
  code,
  requestLogin = requestConsumerWechatLogin,
  storage = globalThis.localStorage
}) => {
  const payload = await requestLogin({
    brandId,
    code
  })

  const authSession = normalizeConsumerWechatAuthSession({
    brandId,
    code,
    payload
  })

  return persistConsumerWechatAuthSession({
    authSession,
    storage
  })
}
