export const AUTH_ROUTE_PREFIXES = {
  consumer: ['/runtime', '/ai', '/quiz', '/lottery', '/events'],
  brand_member: ['/admin'],
  super_admin: ['/super']
}

const DEFAULT_REDIRECTS = {
  consumer: '/home',
  brand_member: '/admin',
  super_admin: '/super'
}

export const getDefaultRedirectForActor = (actorType) =>
  DEFAULT_REDIRECTS[actorType] ?? '/'

export const createSessionTokenPayload = ({ actorType, brandId, role, subject }) => ({
  actor_type: actorType,
  brand_id: brandId,
  role,
  sub: subject
})

const startsWithAllowedPrefix = (path, prefixes) =>
  prefixes.some((prefix) => path === prefix || path.startsWith(`${prefix}/`))

export const canAccessPath = ({ actorType, path, routeBrandId, tokenBrandId }) => {
  const allowedPrefixes = AUTH_ROUTE_PREFIXES[actorType] ?? []

  if (!startsWithAllowedPrefix(path, allowedPrefixes)) {
    return {
      allowed: false,
      redirectTo: getDefaultRedirectForActor(actorType)
    }
  }

  if (
    actorType === 'brand_member' &&
    routeBrandId &&
    tokenBrandId &&
    routeBrandId !== tokenBrandId
  ) {
    return {
      allowed: false,
      redirectTo: getDefaultRedirectForActor(actorType)
    }
  }

  return { allowed: true }
}
