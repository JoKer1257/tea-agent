const DEFAULT_TEMPLATE_GRANTS = {
  brand_001: [
    {
      status: 'active',
      templateId: 'classic-landing',
      templateName: '经典品牌主页'
    },
    {
      status: 'active',
      templateId: 'mountain-story',
      templateName: '山野故事模板'
    },
    {
      status: 'revoked',
      templateId: 'flash-sale',
      templateName: '快闪促销模板'
    }
  ],
  brand_002: [
    {
      status: 'active',
      templateId: 'coastal-story',
      templateName: '海岸叙事模板'
    },
    {
      status: 'active',
      templateId: 'tea-card-grid',
      templateName: '茶卡片宫格模板'
    }
  ]
}

export const createMockTemplateGrantRepository = ({
  templateGrants = DEFAULT_TEMPLATE_GRANTS
} = {}) => {
  const grantsByBrand = Object.fromEntries(
    Object.entries(templateGrants).map(([brandId, grants]) => [brandId, grants.map((grant) => ({ ...grant }))])
  )

  return {
    listTemplateGrants: ({ brandId = 'brand_001' } = {}) => ({
      brandId,
      grants: grantsByBrand[brandId] ?? [],
      total: (grantsByBrand[brandId] ?? []).length
    }),
    updateTemplateGrantStatus: ({ brandId = 'brand_001', status, templateId } = {}) => {
      const grants = grantsByBrand[brandId] ?? []
      const grant = grants.find((item) => item.templateId === templateId)

      if (!grant) {
        throw {
          code: 'template_grant_not_found',
          message: '未找到对应模板授权记录',
          status: 404
        }
      }

      grant.status = status

      return {
        brandId,
        grant: {
          ...grant
        },
        updated: true
      }
    }
  }
}

export const findTemplateGrant = ({
  brandId,
  templateGrantRepository,
  templateId
}) =>
  templateGrantRepository
    .listTemplateGrants({
      brandId
    })
    .grants.find((grant) => grant.templateId === templateId) ?? null

export const assertTemplateGrantActive = ({
  brandId,
  templateGrantRepository,
  templateId
}) => {
  if (!templateId) {
    return
  }

  const grant = findTemplateGrant({
    brandId,
    templateGrantRepository,
    templateId
  })

  if (grant?.status === 'active') {
    return
  }

  throw {
    code: 'template_grant_forbidden',
    hint: '请先在模板授权中启用对应模板后再保存或发布配置',
    message: '当前品牌未授权使用该模板',
    status: 403
  }
}

export const createDefaultTemplateGrantRepository = () => createMockTemplateGrantRepository()
