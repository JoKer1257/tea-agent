import { buildWeChatAuthResponse, validateWeChatLoginCode } from './authWechat.js'
import { resolveMockUserIdFromIdentity } from './authUserMergeMock.js'
import {
  createConsumerSessionEnvelope,
  createWeChatCodeExchangeInput,
  createWeChatUserIdentity
} from './authWechatService.js'

export const createWeChatAuthFlowResult = ({
  brandId,
  code,
  exchangedIdentity,
  identityStore,
  issuedToken,
  userId
}) => {
  const validation = validateWeChatLoginCode(code)

  if (!validation.valid) {
    return {
      error: validation.reason,
      status: 400
    }
  }

  createWeChatCodeExchangeInput({
    brandId,
    code
  })

  const identity = createWeChatUserIdentity({
    brandId,
    openid: exchangedIdentity.openid,
    unionid: exchangedIdentity.unionid
  })

  const resolvedUserId =
    userId ??
    resolveMockUserIdFromIdentity({
      identityStore,
      openid: identity.openid,
      unionid: identity.unionid
    }).userId

  const session = createConsumerSessionEnvelope({
    brandId,
    openid: identity.openid,
    unionid: identity.unionid,
    userId: resolvedUserId
  })

  return buildWeChatAuthResponse({
    expiresIn: session.expiresIn,
    token: issuedToken,
    tokenPayload: session.tokenPayload
  })
}
