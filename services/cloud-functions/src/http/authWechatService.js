import { createConsumerTokenPayload } from '../../../../src/core/auth/tokenPayload.js'

export const createWeChatCodeExchangeInput = ({ brandId, code }) => ({
  brandId,
  code,
  provider: 'wechat-miniprogram'
})

export const createWeChatUserIdentity = ({ brandId, openid, unionid }) => ({
  brandId,
  openid,
  unionid
})

export const createConsumerSessionEnvelope = ({
  brandId,
  openid,
  unionid,
  userId
}) => ({
  expiresIn: 604800,
  tokenPayload: createConsumerTokenPayload({
    brandId,
    openid,
    subject: userId,
    unionid
  })
})
