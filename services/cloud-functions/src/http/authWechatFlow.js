import { buildWeChatAuthResponse, validateWeChatLoginCode } from './authWechat.js'
import {
  createConsumerSessionEnvelope,
  createWeChatCodeExchangeInput,
  createWeChatUserIdentity
} from './authWechatService.js'

export const createWeChatAuthFlowResult = ({
  brandId,
  code,
  exchangedIdentity,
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

  const session = createConsumerSessionEnvelope({
    brandId,
    openid: identity.openid,
    unionid: identity.unionid,
    userId
  })

  return buildWeChatAuthResponse({
    expiresIn: session.expiresIn,
    token: issuedToken,
    tokenPayload: session.tokenPayload
  })
}
