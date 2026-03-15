export const createConsumerTokenPayload = ({ brandId, openid, subject, unionid }) => ({
  actor_type: 'consumer',
  brand_id: brandId,
  openid,
  sub: subject,
  unionid
})

export const createBrandMemberTokenPayload = ({
  brandId,
  email,
  role,
  subject
}) => ({
  actor_type: 'brand_member',
  brand_id: brandId,
  email,
  role,
  sub: subject
})

export const createSuperAdminTokenPayload = ({ mfaVerified, subject }) => ({
  actor_type: 'super_admin',
  mfa_verified: mfaVerified,
  role: 'super_admin',
  sub: subject
})

export const createAuthContextFromTokenPayload = ({
  actor_type,
  brand_id,
  role,
  sub
}) => ({
  actorType: actor_type,
  brandId: brand_id,
  role,
  subject: sub
})

export const isTokenPayloadExpired = ({ exp }, nowInSeconds) =>
  typeof exp === 'number' ? nowInSeconds > exp : false
