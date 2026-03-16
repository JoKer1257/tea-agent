import { createDefaultBrandCatalogRepository } from '../../../../services/cloud-functions/src/http/brandCatalogRepository.js'
import { createDefaultTemplateGrantRepository } from '../../../../services/cloud-functions/src/http/templateGrantRepository.js'
import { createDefaultRuntimeConfigRepository } from '../../../../services/cloud-functions/src/http/runtimeConfigRepository.js'

export const createBrandAdminDemoLinks = () => [
  {
    badge: '可演示',
    badgeTestId: 'brand-admin-demo-dashboard-badge',
    description: '查看品牌流量、互动和转化 KPI，为后续完整图表看板打底。',
    href: '#/admin/brand/dashboard',
    phase: 'Phase 4 看板指标骨架',
    testId: 'brand-admin-demo-dashboard-link',
    title: '品牌看板骨架'
  },
  {
    badge: '可演示',
    badgeTestId: 'brand-admin-demo-preview-badge',
    description: '查看运行时配置如何映射成品牌化预览页面。',
    href: '#/admin/brand/preview-demo',
    phase: 'Phase 0 当前可直接走查',
    testId: 'brand-admin-demo-preview-link',
    title: '品牌预览 Demo'
  },
  {
    badge: '可演示',
    badgeTestId: 'brand-admin-demo-config-badge',
    description: '进入品牌配置 CRUD 骨架，当前可演示版本读取、保存草稿和发布动作。',
    href: '#/admin/brand/config',
    phase: 'Phase 1 版本与配置骨架',
    testId: 'brand-admin-demo-config-link',
    title: '品牌配置骨架'
  },
  {
    badge: '可演示',
    badgeTestId: 'brand-admin-demo-brands-badge',
    description: '查看当前可管理品牌及其版本状态，为后续真实品牌切换打基础。',
    href: '#/admin/brands',
    phase: 'Phase 1 品牌列表骨架',
    testId: 'brand-admin-demo-brands-link',
    title: '品牌列表骨架'
  },
  {
    badge: '可演示',
    badgeTestId: 'brand-admin-demo-templates-badge',
    description: '查看品牌可用模板、已吊销模板和授权状态，为发布校验打基础。',
    href: '#/admin/brand/templates',
    phase: 'Phase 1 模板授权骨架',
    testId: 'brand-admin-demo-templates-link',
    title: '模板授权骨架'
  }
]

export const createAdminDemoSummary = (demoLinks) => ({
  demoCount: demoLinks.filter((link) => link.badge === '可演示').length,
  placeholderCount: demoLinks.filter((link) => link.badge === '占位').length,
  totalCount: demoLinks.length
})

export const createAdminActivityLog = ({
  brands,
  templateGrantGroups,
  versionStates
} = {}) => {
  const brandCatalogRepository = createDefaultBrandCatalogRepository()
  const templateGrantRepository = createDefaultTemplateGrantRepository()
  const runtimeConfigRepository = createDefaultRuntimeConfigRepository()

  const resolvedBrands = brands ?? brandCatalogRepository.listBrands().brands
  const resolvedVersionStates =
    versionStates ??
    resolvedBrands.map((brand) => runtimeConfigRepository.listVersions({ brandId: brand.brandId }))
  const resolvedTemplateGrantGroups =
    templateGrantGroups ??
    resolvedBrands.map((brand) =>
      templateGrantRepository.listTemplateGrants({
        brandId: brand.brandId
      })
    )

  const brandMap = new Map(
    resolvedBrands.map((brand) => [brand.brandId, brand.brandName ?? brand.name ?? brand.brandId])
  )

  const versionEntries = resolvedVersionStates.flatMap((state) => {
    const brandName = brandMap.get(state.brandId) ?? state.brandId

    const entries = []

    if (state.latestPublishedVersion != null) {
      entries.push({
        badge: '已发布',
        brandId: state.brandId,
        brandName,
        detail: `当前最新发布版本 v${state.latestPublishedVersion}，可继续预览和回滚。`,
        testId: `brand-admin-activity-published-${state.brandId}`,
        title: '运行时配置已发布'
      })
    }

    if ((state.latestDraftVersion ?? 0) > (state.latestPublishedVersion ?? 0)) {
      entries.push(
        {
          badge: '待发布',
          brandId: state.brandId,
          brandName,
          detail: `存在更高草稿版本 v${state.latestDraftVersion}，建议确认后完成发布。`,
          testId: `brand-admin-activity-draft-${state.brandId}`,
          title: '有草稿待发布'
        }
      )
    }

    return entries
  })

  const revokedGrantEntries = resolvedTemplateGrantGroups.flatMap((group) => {
    const brandName = brandMap.get(group.brandId) ?? group.brandId

    return (group.grants ?? [])
      .filter((grant) => grant.status === 'revoked')
      .map((grant) => ({
        badge: '风险',
        brandId: group.brandId,
        brandName,
        detail: `模板「${grant.templateName}」已吊销，后续使用该模板发布会被拦截。`,
        testId: `brand-admin-activity-grant-${group.brandId}`,
        title: '模板授权影响发布'
      }))
  })

  return [...versionEntries, ...revokedGrantEntries].slice(0, 5)
}

export const createAdminReleaseSnapshot = ({
  brands,
  templateGrantGroups,
  versionStates
} = {}) => {
  const brandCatalogRepository = createDefaultBrandCatalogRepository()
  const templateGrantRepository = createDefaultTemplateGrantRepository()
  const runtimeConfigRepository = createDefaultRuntimeConfigRepository()

  const resolvedBrands = brands ?? brandCatalogRepository.listBrands().brands
  const resolvedVersionStates =
    versionStates ??
    resolvedBrands.map((brand) => runtimeConfigRepository.listVersions({ brandId: brand.brandId }))
  const resolvedTemplateGrantGroups =
    templateGrantGroups ??
    resolvedBrands.map((brand) =>
      templateGrantRepository.listTemplateGrants({
        brandId: brand.brandId
      })
    )

  const activeBrandCount = resolvedBrands.filter((brand) => brand.status === 'active').length
  const brandsWithPublishedConfig = resolvedVersionStates.filter(
    (state) => state.latestPublishedVersion != null
  ).length
  const rollbackReadyCount = brandsWithPublishedConfig
  const latestPublishedVersion = resolvedVersionStates.reduce(
    (latest, state) =>
      Math.max(latest, Number(state.latestPublishedVersion ?? 0)),
    0
  )
  const activeTemplateGrantCount = resolvedTemplateGrantGroups.filter((group) =>
    group.grants?.some((grant) => grant.status === 'active')
  ).length
  const revokedTemplateGrantCount = resolvedTemplateGrantGroups.reduce(
    (count, group) => count + (group.grants?.filter((grant) => grant.status === 'revoked').length ?? 0),
    0
  )

  return {
    activeBrandCount,
    activeTemplateGrantCount,
    brandsWithPublishedConfig,
    latestPublishedVersion,
    revokedTemplateGrantCount,
    rollbackReadyCount
  }
}
