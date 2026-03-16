import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'

const DEFAULT_PLATFORM_OVERVIEW = {
  activeBrands: 2,
  metrics: {
    aiChatCount: 1,
    couponUseCount: 0,
    lotteryDrawCount: 0,
    phoneBindCount: 1,
    pv: 3,
    quizCompleteCount: 1,
    scanCount: 1,
    uv: 3
  },
  topBrands: [
    {
      brandId: 'brand_001',
      latestDate: '2026-03-16',
      totalEvents: 6
    },
    {
      brandId: 'brand_002',
      latestDate: '2026-03-16',
      totalEvents: 1
    }
  ],
  totalEvents: 7
}

const DEFAULT_ROLLUP_HISTORY = {
  history: []
}

const DEFAULT_ROLLUP_STATUS = {
  lagDays: 0,
  pendingDates: [],
  schedulerEnabled: true
}

const sumRollupMetric = ({
  field,
  rollups = []
}: {
  field: string
  rollups?: Array<Record<string, unknown>>
}) =>
  rollups.reduce((total, rollup) => {
    const metrics = (rollup.metrics as Record<string, number> | undefined) ?? {}
    return total + Number(metrics[field] ?? 0)
  }, 0)

export const createSuperPlatformCloudBaseEnv = (env: Record<string, string | undefined> = {}) =>
  Object.fromEntries(
    Object.entries({
      CLOUDBASE_API_TOKEN: env.VITE_CLOUDBASE_API_TOKEN ?? env.CLOUDBASE_API_TOKEN,
      CLOUDBASE_ENV_ID: env.VITE_CLOUDBASE_ENV_ID ?? env.CLOUDBASE_ENV_ID,
      CLOUDBASE_EVENTS_COLLECTION:
        env.VITE_CLOUDBASE_EVENTS_COLLECTION ?? env.CLOUDBASE_EVENTS_COLLECTION,
      CLOUDBASE_GATEWAY_BASE_URL:
        env.VITE_CLOUDBASE_GATEWAY_BASE_URL ?? env.CLOUDBASE_GATEWAY_BASE_URL,
      CLOUDBASE_HTTP_ACCESS_BASE_URL:
        env.VITE_CLOUDBASE_HTTP_ACCESS_BASE_URL ?? env.CLOUDBASE_HTTP_ACCESS_BASE_URL,
      CLOUDBASE_REGION: env.VITE_CLOUDBASE_REGION ?? env.CLOUDBASE_REGION,
      CLOUDBASE_RUNTIME_CONFIG_ENDPOINT:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT ?? env.CLOUDBASE_RUNTIME_CONFIG_ENDPOINT,
      CLOUDBASE_RUNTIME_CONFIG_TOKEN:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_TOKEN ?? env.CLOUDBASE_RUNTIME_CONFIG_TOKEN,
      CLOUDBASE_RUNTIME_CONFIG_URL:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_URL ?? env.CLOUDBASE_RUNTIME_CONFIG_URL,
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS ??
        env.CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS
    }).filter(([, value]) => value !== undefined && value !== '')
  ) as Record<string, string>

export const createPlatformCards = (overview = DEFAULT_PLATFORM_OVERVIEW) => [
  {
    label: '活跃品牌',
    testId: 'super-platform-card-brands',
    value: overview.activeBrands ?? 0
  },
  {
    label: '总事件数',
    testId: 'super-platform-card-events',
    value: overview.totalEvents ?? 0
  },
  {
    label: '平台 PV',
    testId: 'super-platform-card-pv',
    value: overview.metrics?.pv ?? 0
  },
  {
    label: '平台 UV',
    testId: 'super-platform-card-uv',
    value: overview.metrics?.uv ?? 0
  }
]

export const createPlatformAlerts = (overview = DEFAULT_PLATFORM_OVERVIEW) => [
  {
    detail: `当前共有 ${overview.activeBrands ?? 0} 个活跃品牌接入运行时配置链路。`,
    label: '品牌覆盖'
  },
  {
    detail: `平台累计事件 ${overview.totalEvents ?? 0} 条，其中 AI 调用 ${overview.metrics?.aiChatCount ?? 0} 次。`,
    label: '互动摘要'
  }
]

export const createPlatformSchedulerSummary = ({
  history = [],
  status = DEFAULT_ROLLUP_STATUS
}: {
  history?: Array<Record<string, unknown>>
  status?: Record<string, unknown>
}) => {
  const orderedHistory = [...history].sort((left, right) => {
    const leftAt = String(left.startedAt ?? left.generatedAt ?? left.finishedAt ?? '')
    const rightAt = String(right.startedAt ?? right.generatedAt ?? right.finishedAt ?? '')
    return rightAt.localeCompare(leftAt)
  })
  const latestRun = orderedHistory[0] ?? {}
  const pendingDates = Array.isArray(status.pendingDates) ? status.pendingDates : []

  return {
    lagDays: Number(status.lagDays ?? 0),
    lastRunAt: String(
      latestRun.startedAt ??
        latestRun.generatedAt ??
        latestRun.finishedAt ??
        latestRun.completedAt ??
        '--'
    ),
    lastRunStatus: String(latestRun.status ?? 'unknown'),
    pendingDates,
    pendingDatesCount: pendingDates.length,
    schedulerEnabled: Boolean(status.schedulerEnabled ?? true)
  }
}

export const createPlatformBrandComparisonRows = ({
  overview = DEFAULT_PLATFORM_OVERVIEW,
  rollupsByBrand = {}
}: {
  overview?: Record<string, unknown>
  rollupsByBrand?: Record<string, Array<Record<string, unknown>>>
}) =>
  ((overview.topBrands as Array<Record<string, unknown>> | undefined) ?? []).map((brand) => {
    const brandId = String(brand.brandId ?? '')
    const brandRollups = rollupsByBrand[brandId] ?? []
    const recentRollups = brandRollups.slice(-7)

    return {
      aiChatCount7d: sumRollupMetric({
        field: 'aiChatCount',
        rollups: recentRollups
      }),
      brandId,
      latestDate: String(brand.latestDate ?? '--'),
      pv7d: sumRollupMetric({
        field: 'pv',
        rollups: recentRollups
      }),
      totalEvents: Number(brand.totalEvents ?? 0),
      totalEvents7d: recentRollups.reduce(
        (total, rollup) => total + Number(rollup.totalEvents ?? 0),
        0
      ),
      uv7d: sumRollupMetric({
        field: 'uv',
        rollups: recentRollups
      })
    }
  })

export const createSuperPlatformRequestHandlers = ({
  env = createSuperPlatformCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestBrandRollups,
  requestPlatformOverview,
  requestRollupHistory,
  requestRollupStatus
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestBrandRollups?: (params: {
    brandId: string
    limit: number
  }) => Promise<Record<string, unknown>>
  requestPlatformOverview?: () => Promise<Record<string, unknown>>
  requestRollupHistory?: (params: { limit: number }) => Promise<Record<string, unknown>>
  requestRollupStatus?: () => Promise<Record<string, unknown>>
} = {}) => {
  if (
    requestPlatformOverview &&
    requestRollupStatus &&
    requestRollupHistory &&
    requestBrandRollups
  ) {
    return {
      requestBrandRollups,
      requestPlatformOverview,
      requestRollupHistory,
      requestRollupStatus
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  }) as {
    getBrandDailyRollups?: (params: Record<string, unknown>) => Promise<Record<string, unknown>>
    getPlatformOverviewMetrics?: (params: Record<string, unknown>) => Promise<Record<string, unknown>>
    getRollupHistory?: (params: Record<string, unknown>) => Promise<Record<string, unknown>>
    getRollupSchedulerStatus?: (params: Record<string, unknown>) => Promise<Record<string, unknown>>
  } | null

  if (
    liveGatewayClient?.getPlatformOverviewMetrics &&
    liveGatewayClient?.getRollupSchedulerStatus &&
    liveGatewayClient?.getBrandDailyRollups
  ) {
    return {
      requestBrandRollups: async ({
        brandId,
        limit
      }: {
        brandId: string
        limit: number
      }) =>
        liveGatewayClient.getBrandDailyRollups({
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION,
          limit
        }),
      requestPlatformOverview: async () =>
        liveGatewayClient.getPlatformOverviewMetrics({
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION
        }),
      requestRollupHistory:
        requestRollupHistory ??
        (async ({ limit }: { limit: number }) =>
          liveGatewayClient.getRollupHistory?.({
            envId: env.CLOUDBASE_ENV_ID,
            eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION,
            limit
          }) ?? DEFAULT_ROLLUP_HISTORY),
      requestRollupStatus: async () =>
        liveGatewayClient.getRollupSchedulerStatus({
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION
        })
    }
  }

  return {
    requestBrandRollups:
      requestBrandRollups ??
      (async ({ brandId, limit }: { brandId: string; limit: number }) => {
        try {
          const envelope = await localHandleHttpRequest({
            query: {
              brandId,
              limit
            },
            requestId: `req_super_platform_brand_rollups_${brandId}_${limit}`,
            routeId: 'analytics.brand-daily-rollups'
          })

          if (envelope?.success && envelope.data) {
            return envelope.data
          }
        } catch {
          // ignore and fallback to deterministic fixtures
        }

        return {
          brandId,
          limit,
          rollups: []
        }
      }),
    requestPlatformOverview:
      requestPlatformOverview ??
      (async () => {
        try {
          const envelope = await localHandleHttpRequest({
            requestId: 'req_super_platform_overview',
            routeId: 'analytics.platform-overview'
          })

          if (envelope?.success && envelope.data) {
            return envelope.data
          }
        } catch {
          // ignore and fallback to deterministic fixtures
        }

        return DEFAULT_PLATFORM_OVERVIEW
      }),
    requestRollupHistory:
      requestRollupHistory ??
      (async ({ limit }: { limit: number }) => {
        try {
          const envelope = await localHandleHttpRequest({
            query: {
              limit
            },
            requestId: `req_super_platform_rollup_history_${limit}`,
            routeId: 'analytics.rollup-history'
          })

          if (envelope?.success && envelope.data) {
            return envelope.data
          }
        } catch {
          // ignore and fallback to deterministic fixtures
        }

        return DEFAULT_ROLLUP_HISTORY
      }),
    requestRollupStatus:
      requestRollupStatus ??
      (async () => {
        try {
          const envelope = await localHandleHttpRequest({
            requestId: 'req_super_platform_rollup_status',
            routeId: 'analytics.rollup-status'
          })

          if (envelope?.success && envelope.data) {
            return envelope.data
          }
        } catch {
          // ignore and fallback to deterministic fixtures
        }

        return DEFAULT_ROLLUP_STATUS
      })
  }
}

export const loadSuperPlatformDashboard = async ({
  requestBrandRollups,
  requestPlatformOverview,
  requestRollupHistory,
  requestRollupStatus
}: {
  requestBrandRollups?: (params: { brandId: string; limit: number }) => Promise<Record<string, unknown>>
  requestPlatformOverview?: () => Promise<Record<string, unknown>>
  requestRollupHistory?: (params: { limit: number }) => Promise<Record<string, unknown>>
  requestRollupStatus?: () => Promise<Record<string, unknown>>
} = {}) => {
  const handlers = createSuperPlatformRequestHandlers({
    requestBrandRollups,
    requestPlatformOverview,
    requestRollupHistory,
    requestRollupStatus
  })
  const [overview, schedulerStatus, historyResult] = await Promise.all([
    handlers.requestPlatformOverview(),
    handlers.requestRollupStatus(),
    handlers.requestRollupHistory({
      limit: 5
    })
  ])
  const schedulerSummary = createPlatformSchedulerSummary({
    history: (historyResult.history as Array<Record<string, unknown>> | undefined) ?? [],
    status: schedulerStatus
  })

  return {
    alerts: createPlatformAlerts(overview),
    cards: createPlatformCards(overview),
    overview,
    schedulerSummary,
    topBrands: overview.topBrands ?? []
  }
}

export const loadSuperPlatformBrandComparison = async ({
  requestBrandRollups,
  requestPlatformOverview,
  requestRollupHistory,
  requestRollupStatus
}: {
  requestBrandRollups?: (params: { brandId: string; limit: number }) => Promise<Record<string, unknown>>
  requestPlatformOverview?: () => Promise<Record<string, unknown>>
  requestRollupHistory?: (params: { limit: number }) => Promise<Record<string, unknown>>
  requestRollupStatus?: () => Promise<Record<string, unknown>>
} = {}) => {
  const handlers = createSuperPlatformRequestHandlers({
    requestBrandRollups,
    requestPlatformOverview,
    requestRollupHistory,
    requestRollupStatus
  })
  const [overview, historyResult, schedulerStatus] = await Promise.all([
    handlers.requestPlatformOverview(),
    handlers.requestRollupHistory({
      limit: 10
    }),
    handlers.requestRollupStatus()
  ])
  const topBrands = (overview.topBrands as Array<Record<string, unknown>> | undefined) ?? []
  const rollupResponses = await Promise.all(
    topBrands.map(async (brand) => {
      const brandId = String(brand.brandId ?? '')
      const response = await handlers.requestBrandRollups({
        brandId,
        limit: 30
      })

      return {
        brandId,
        rollups: (response.rollups as Array<Record<string, unknown>> | undefined) ?? []
      }
    })
  )
  const rollupsByBrand = rollupResponses.reduce(
    (accumulator, item) => ({
      ...accumulator,
      [item.brandId]: item.rollups
    }),
    {} as Record<string, Array<Record<string, unknown>>>
  )

  return {
    overview,
    rows: createPlatformBrandComparisonRows({
      overview,
      rollupsByBrand
    }),
    schedulerSummary: createPlatformSchedulerSummary({
      history: (historyResult.history as Array<Record<string, unknown>> | undefined) ?? [],
      status: schedulerStatus
    })
  }
}
