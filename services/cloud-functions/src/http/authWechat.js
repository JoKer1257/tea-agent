export const createWeChatAuthRequest = ({ brandId, code }) => ({
  body: {
    brand_id: brandId,
    code
  },
  routeId: 'auth.wechat.login'
})

export const validateWeChatLoginCode = (code) =>
  code ? { valid: true } : { valid: false, reason: 'missing_code' }

export const buildWeChatAuthResponse = ({ expiresIn, token, tokenPayload }) => ({
  actor_type: tokenPayload.actor_type,
  brand_id: tokenPayload.brand_id,
  expires_in: expiresIn,
  token,
  user_id: tokenPayload.sub
})
