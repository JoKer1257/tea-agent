export const createAdminActivityItems = ({
  brandId,
  brands = [],
  templateGrantGroups = [],
  versionStates = []
} = {}) => {
  const brandMap = new Map(
    brands.map((brand) => [brand.brandId, brand.brandName ?? brand.name ?? brand.brandId])
  )

  const versionEntries = versionStates.flatMap((state) => {
    const resolvedBrandName = brandMap.get(state.brandId) ?? state.brandId
    const entries = []

    if (state.latestPublishedVersion != null) {
      entries.push({
        badge: '已发布',
        brandId: state.brandId,
        brandName: resolvedBrandName,
        detail: `当前最新发布版本 v${state.latestPublishedVersion}，可继续预览和回滚。`,
        testId: `brand-admin-activity-published-${state.brandId}`,
        title: '运行时配置已发布'
      })
    }

    if ((state.latestDraftVersion ?? 0) > (state.latestPublishedVersion ?? 0)) {
      entries.push({
        badge: '待发布',
        brandId: state.brandId,
        brandName: resolvedBrandName,
        detail: `存在更高草稿版本 v${state.latestDraftVersion}，建议确认后完成发布。`,
        testId: `brand-admin-activity-draft-${state.brandId}`,
        title: '有草稿待发布'
      })
    }

    return entries
  })

  const revokedGrantEntries = templateGrantGroups.flatMap((group) => {
    const resolvedBrandName = brandMap.get(group.brandId) ?? group.brandId

    return (group.grants ?? [])
      .filter((grant) => grant.status === 'revoked')
      .map((grant) => ({
        badge: '风险',
        brandId: group.brandId,
        brandName: resolvedBrandName,
        detail: `模板「${grant.templateName}」已吊销，后续使用该模板发布会被拦截。`,
        testId: `brand-admin-activity-grant-${group.brandId}`,
        title: '模板授权影响发布'
      }))
  })

  const items = [...versionEntries, ...revokedGrantEntries]

  return {
    brandId,
    items: brandId ? items.filter((item) => item.brandId === brandId) : items
  }
}

export const createDefaultAdminActivityRepository = ({
  brandCatalogRepository,
  runtimeConfigRepository,
  templateGrantRepository
}) => ({
  listAdminActivities: ({ brandId } = {}) => {
    const brands = brandCatalogRepository.listBrands().brands
    const versionStates = brands.map((brand) =>
      runtimeConfigRepository.listVersions({
        brandId: brand.brandId
      })
    )
    const templateGrantGroups = brands.map((brand) =>
      templateGrantRepository.listTemplateGrants({
        brandId: brand.brandId
      })
    )

    return createAdminActivityItems({
      brandId,
      brands,
      templateGrantGroups,
      versionStates
    })
  }
})
