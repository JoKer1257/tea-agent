export const createPreviewForbiddenError = () => ({
  code: 'preview_forbidden',
  hint: '请切换品牌身份或联系管理员开通预览权限',
  message: '当前账号没有预览该品牌配置的权限',
  status: 403
})

export const canPreviewBrandConfig = ({
  actorType,
  requestedBrandId,
  tokenBrandId
}) => {
  if (actorType === 'super_admin') {
    return {
      allowed: true,
      scope: 'super_admin'
    }
  }

  if (
    actorType === 'brand_member' &&
    requestedBrandId &&
    tokenBrandId &&
    requestedBrandId === tokenBrandId
  ) {
    return {
      allowed: true,
      scope: 'brand_member'
    }
  }

  return {
    allowed: false,
    error: createPreviewForbiddenError()
  }
}

export const assertBrandPreviewAccess = (input) => {
  const result = canPreviewBrandConfig(input)

  if (!result.allowed) {
    throw result.error
  }

  return result
}
