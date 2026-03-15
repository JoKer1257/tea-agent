export const AUTH_AUDIENCES = ['consumer', 'brand-admin', 'super-admin'] as const

export const PLATFORM_ROLES = [
  'consumer_guest',
  'consumer_member',
  'brand_operator',
  'brand_admin',
  'super_admin'
] as const

export type AuthAudience = (typeof AUTH_AUDIENCES)[number]
export type PlatformRole = (typeof PLATFORM_ROLES)[number]

export interface AuthContextInput {
  audience: AuthAudience
  brandId?: string
  role: PlatformRole
  userId: string
}

export const createAuthContext = ({ audience, brandId, role, userId }: AuthContextInput) => ({
  audience,
  brandId,
  role,
  userId
})
