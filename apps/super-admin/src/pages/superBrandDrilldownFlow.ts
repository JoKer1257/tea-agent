import { loadLiveAdminActivityLog } from '../../../brand-admin/src/pages/adminActivityFlow'
import { loadTemplateGrants } from '../../../brand-admin/src/pages/templateGrantFlow'
import { loadSuperBrandCatalog } from './superBrandCatalogFlow'

export const createSuperBrandDrilldownCards = ({
  activities = [],
  brand = {},
  grants = []
}: {
  activities?: Array<Record<string, unknown>>
  brand?: Record<string, unknown>
  grants?: Array<Record<string, unknown>>
} = {}) => {
  const activeGrantCount = grants.filter((grant) => grant.status === 'active').length

  return [
    {
      label: '最新草稿',
      testId: 'super-brand-drilldown-card-draft',
      value: brand.latestDraftVersion ?? 0
    },
    {
      label: '最新发布',
      testId: 'super-brand-drilldown-card-published',
      value: brand.latestPublishedVersion ?? 0
    },
    {
      label: '有效模板',
      testId: 'super-brand-drilldown-card-grants',
      value: activeGrantCount
    },
    {
      label: '最近动作',
      testId: 'super-brand-drilldown-card-activities',
      value: activities.length
    }
  ]
}

export const loadSuperBrandDrilldown = async ({
  brandId,
  loadAdminActivityLogFn = loadLiveAdminActivityLog,
  loadSuperBrandCatalogFn = loadSuperBrandCatalog,
  loadTemplateGrantsFn = loadTemplateGrants
}: {
  brandId: string
  loadAdminActivityLogFn?: typeof loadLiveAdminActivityLog
  loadSuperBrandCatalogFn?: typeof loadSuperBrandCatalog
  loadTemplateGrantsFn?: typeof loadTemplateGrants
}) => {
  const catalog = await loadSuperBrandCatalogFn()
  const brand = (catalog.brands ?? []).find((item) => item.brandId === brandId) ?? null

  if (!brand) {
    return {
      activities: [],
      brand: null,
      cards: createSuperBrandDrilldownCards(),
      grants: [],
      missing: true
    }
  }

  const [grantsResponse, activityResponse] = await Promise.all([
    loadTemplateGrantsFn({
      brandId
    }),
    loadAdminActivityLogFn({
      brandId
    })
  ])

  const grants = grantsResponse.grants ?? []
  const activities = activityResponse.items ?? []

  return {
    activities,
    brand,
    cards: createSuperBrandDrilldownCards({
      activities,
      brand,
      grants
    }),
    grants,
    missing: false
  }
}
