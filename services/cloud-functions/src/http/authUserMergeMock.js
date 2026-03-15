const createGeneratedUserId = (openid) => `usr_${openid}`

export const resolveMockUserIdFromIdentity = ({
  identityStore = {},
  openid,
  unionid
}) => {
  if (unionid && identityStore.unionids?.[unionid]) {
    return {
      matchedBy: 'unionid',
      userId: identityStore.unionids[unionid]
    }
  }

  if (openid && identityStore.openids?.[openid]) {
    return {
      matchedBy: 'openid',
      userId: identityStore.openids[openid]
    }
  }

  return {
    matchedBy: 'generated',
    userId: createGeneratedUserId(openid)
  }
}
