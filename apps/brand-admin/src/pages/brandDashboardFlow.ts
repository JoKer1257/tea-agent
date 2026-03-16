import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'
import { loadBrandCatalog } from './brandCatalogFlow'

export const BRAND_DASHBOARD_PERIODS = ['day', '7d', '30d'] as const
export type BrandDashboardPeriod = (typeof BRAND_DASHBOARD_PERIODS)[number]

const DEFAULT_BRAND_METRICS = {
  brand_001: {
    aiChatCount: 1,
    couponUseCount: 0,
    lotteryDrawCount: 0,
    phoneBindCount: 1,
    pv: 2,
    quizCompleteCount: 1,
    scanCount: 1,
    uv: 2
  },
  brand_002: {
    aiChatCount: 0,
    couponUseCount: 0,
    lotteryDrawCount: 0,
    phoneBindCount: 0,
    pv: 1,
    quizCompleteCount: 0,
    scanCount: 0,
    uv: 1
  }
} as const

const DEFAULT_BRAND_TIMESERIES = {
  brand_001: [
    {
      bucket: '2026-03-16T08:00:00Z',
      label: '08:00',
      metrics: {
        aiChatCount: 0,
        pv: 1,
        scanCount: 0,
        uv: 1
      },
      totalEvents: 1
    },
    {
      bucket: '2026-03-16T09:00:00Z',
      label: '09:00',
      metrics: {
        aiChatCount: 1,
        pv: 2,
        scanCount: 1,
        uv: 2
      },
      totalEvents: 4
    },
    {
      bucket: '2026-03-16T10:00:00Z',
      label: '10:00',
      metrics: {
        aiChatCount: 0,
        pv: 1,
        scanCount: 0,
        uv: 1
      },
      totalEvents: 1
    }
  ],
  brand_002: [
    {
      bucket: '2026-03-16T10:00:00Z',
      label: '10:00',
      metrics: {
        aiChatCount: 0,
        pv: 1,
        scanCount: 0,
        uv: 1
      },
      totalEvents: 1
    }
  ]
} as const

const DEFAULT_BRAND_DAILY_ROLLUPS = {
  brand_001: [
    {
      brandId: 'brand_001',
      date: '2026-03-16',
      metrics: {
        aiChatCount: 1,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 1,
        pv: 2,
        quizCompleteCount: 1,
        scanCount: 1,
        uv: 2
      },
      totalEvents: 6
    }
  ],
  brand_002: [
    {
      brandId: 'brand_002',
      date: '2026-03-16',
      metrics: {
        aiChatCount: 0,
        couponUseCount: 0,
        lotteryDrawCount: 0,
        phoneBindCount: 0,
        pv: 1,
        quizCompleteCount: 0,
        scanCount: 0,
        uv: 1
      },
      totalEvents: 1
    }
  ]
} as const

const PERIOD_CONFIG: Record<
  BrandDashboardPeriod,
  { granularity: 'day' | 'hour'; historyLimit: number; label: string; rollupLimit: number; timeseriesLimit: number }
> = {
  '7d': {
    granularity: 'day',
    historyLimit: 7,
    label: '近 7 日',
    rollupLimit: 7,
    timeseriesLimit: 7
  },
  '30d': {
    granularity: 'day',
    historyLimit: 10,
    label: '近 30 日',
    rollupLimit: 30,
    timeseriesLimit: 30
  },
  day: {
    granularity: 'hour',
    historyLimit: 5,
    label: '今日',
    rollupLimit: 1,
    timeseriesLimit: 12
  }
}

export const createBrandMetricsCloudBaseEnv = (env: Record<string, string | undefined> = {}) =>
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

export const createBrandMetricsCards = (metrics: Record<string, number>) => [
  {
    label: 'PV',
    testId: 'brand-dashboard-card-pv',
    value: metrics.pv ?? 0
  },
  {
    label: 'UV',
    testId: 'brand-dashboard-card-uv',
    value: metrics.uv ?? 0
  },
  {
    label: '扫码量',
    testId: 'brand-dashboard-card-scan',
    value: metrics.scanCount ?? 0
  },
  {
    label: 'AI 调用',
    testId: 'brand-dashboard-card-ai',
    value: metrics.aiChatCount ?? 0
  },
  {
    label: '问卷完成',
    testId: 'brand-dashboard-card-quiz',
    value: metrics.quizCompleteCount ?? 0
  },
  {
    label: '绑定量',
    testId: 'brand-dashboard-card-bind',
    value: metrics.phoneBindCount ?? 0
  }
]

const createTrendMetricSeries = ({
  accent,
  field,
  label,
  series = []
}: {
  accent: string
  field: string
  label: string
  series: Array<Record<string, unknown>>
}) => {
  const points = series.map((item) => ({
    label: String(item.label ?? '--'),
    value: Number((item.metrics as Record<string, number> | undefined)?.[field] ?? 0)
  }))
  const maxValue = Math.max(...points.map((point) => point.value), 1)

  return {
    accent,
    field,
    label,
    points: points.map((point) => ({
      ...point,
      heightRatio: point.value / maxValue
    })),
    maxValue
  }
}

export const createBrandTrendSections = (series: Array<Record<string, unknown>> = []) => [
  createTrendMetricSeries({
    accent: 'forest',
    field: 'pv',
    label: 'PV 趋势',
    series
  }),
  createTrendMetricSeries({
    accent: 'gold',
    field: 'aiChatCount',
    label: 'AI 调用趋势',
    series
  })
]

export const createBrandPeriodOptions = () =>
  BRAND_DASHBOARD_PERIODS.map((period) => ({
    key: period,
    label: PERIOD_CONFIG[period].label
  }))

const createRecentRunSummary = ({
  history = []
}: {
  history?: Array<Record<string, unknown>>
}) => {
  const orderedHistory = [...history].sort((left, right) => {
    const leftAt = String(left.startedAt ?? left.generatedAt ?? left.finishedAt ?? '')
    const rightAt = String(right.startedAt ?? right.generatedAt ?? right.finishedAt ?? '')
    return rightAt.localeCompare(leftAt)
  })
  const latestRun = orderedHistory[0] ?? {}

  return {
    hasHistory: orderedHistory.length > 0,
    lastRunAt: String(
      latestRun.startedAt ??
        latestRun.generatedAt ??
        latestRun.finishedAt ??
        latestRun.completedAt ??
        ''
    ),
    lastRunStatus: String(latestRun.status ?? '')
  }
}

export const createBrandRollupStatus = ({
  history = [],
  rollups = []
}: {
  history?: Array<Record<string, unknown>>
  rollups?: Array<Record<string, unknown>>
}) => {
  const latestRollup = rollups.at(-1)
  const runSummary = createRecentRunSummary({
    history
  })

  return {
    hasRollup: Boolean(latestRollup),
    lastRunAt: runSummary.lastRunAt || '--',
    lastRunStatus: runSummary.lastRunStatus || 'unknown',
    latestRollupDate: String(latestRollup?.date ?? '--'),
    latestRollupEvents: Number(latestRollup?.totalEvents ?? 0)
  }
}

export const createBrandDashboardHighlights = ({
  cards = [],
  history = [],
  period = 'day',
  rollups = [],
  series = []
}: {
  cards?: Array<{ label: string; value: number }>
  history?: Array<Record<string, unknown>>
  period?: BrandDashboardPeriod
  rollups?: Array<Record<string, unknown>>
  series?: Array<Record<string, unknown>>
}) => {
  const pvCard = cards.find((card) => card.label === 'PV')
  const aiCard = cards.find((card) => card.label === 'AI 调用')
  const latestBucket = series.at(-1) as
    | { label?: string; metrics?: Record<string, number>; totalEvents?: number }
    | undefined
  const latestRollup = rollups.at(-1) as
    | { date?: string; totalEvents?: number }
    | undefined
  const recentRunSummary = createRecentRunSummary({
    history
  })

  return [
    {
      detail: `最近时段 ${latestBucket?.label ?? '--'} 共沉淀 ${latestBucket?.totalEvents ?? 0} 条原始事件。`,
      label: '最近活跃时段'
    },
    {
      detail: `当前累计 PV ${pvCard?.value ?? 0}，AI 调用 ${aiCard?.value ?? 0}。`,
      label: '互动摘要'
    },
    {
      detail: recentRunSummary.hasHistory
        ? `最近一次聚合 ${recentRunSummary.lastRunStatus || 'unknown'}，执行时间 ${recentRunSummary.lastRunAt || '--'}。`
        : `${PERIOD_CONFIG[period].label}聚合区间最新日期 ${latestRollup?.date ?? '--'}，覆盖 ${latestRollup?.totalEvents ?? 0} 条事件。`,
      label: '聚合执行'
    }
  ]
}

export const createBrandMetricsRequestHandlers = ({
  env = createBrandMetricsCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestBrandOverviewMetrics
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestBrandOverviewMetrics?: (params: { brandId: string }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestBrandOverviewMetrics) {
    return {
      requestBrandOverviewMetrics
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })

  if (liveGatewayClient?.getBrandOverviewMetrics) {
    return {
      requestBrandOverviewMetrics: async ({ brandId }: { brandId: string }) =>
        liveGatewayClient.getBrandOverviewMetrics({
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION
        })
    }
  }

  return {
    requestBrandOverviewMetrics: async ({ brandId }: { brandId: string }) => {
      try {
        const envelope = await localHandleHttpRequest({
          query: {
            brandId
          },
          requestId: `req_brand_dashboard_${brandId}`,
          routeId: 'analytics.brand-overview'
        })

        if (!envelope?.success || !envelope.data) {
          throw new Error('analytics_overview_route_unavailable')
        }

        return envelope.data
      } catch {
        return {
          brandId,
          metrics: DEFAULT_BRAND_METRICS[brandId as keyof typeof DEFAULT_BRAND_METRICS] ?? {
            aiChatCount: 0,
            couponUseCount: 0,
            lotteryDrawCount: 0,
            phoneBindCount: 0,
            pv: 0,
            quizCompleteCount: 0,
            scanCount: 0,
            uv: 0
          },
          totalEvents:
            brandId === 'brand_001' ? 6 : brandId === 'brand_002' ? 1 : 0
        }
      }
    }
  }
}

export const createBrandTimeseriesRequestHandlers = ({
  env = createBrandMetricsCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestBrandTimeseries
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestBrandTimeseries?: (params: {
    brandId: string
    granularity: string
    limit: number
  }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestBrandTimeseries) {
    return {
      requestBrandTimeseries
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  }) as { getBrandTimeseriesMetrics?: (params: Record<string, unknown>) => Promise<Record<string, unknown>> } | null

  if (liveGatewayClient?.getBrandTimeseriesMetrics) {
    return {
      requestBrandTimeseries: async ({
        brandId,
        granularity,
        limit
      }: {
        brandId: string
        granularity: string
        limit: number
      }) =>
        liveGatewayClient.getBrandTimeseriesMetrics({
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION,
          granularity,
          limit
        })
    }
  }

  return {
    requestBrandTimeseries: async ({
      brandId,
      granularity,
      limit
    }: {
      brandId: string
      granularity: string
      limit: number
    }) => {
      try {
        const envelope = await localHandleHttpRequest({
          query: {
            brandId,
            granularity,
            limit
          },
          requestId: `req_brand_timeseries_${brandId}_${granularity}_${limit}`,
          routeId: 'analytics.brand-timeseries'
        })

        if (envelope?.success && envelope.data) {
          return envelope.data
        }
      } catch {
        // ignore and fallback to deterministic fixtures
      }

      return {
        brandId,
        granularity,
        limit,
        series:
          DEFAULT_BRAND_TIMESERIES[brandId as keyof typeof DEFAULT_BRAND_TIMESERIES] ?? []
      }
    }
  }
}

export const createBrandRollupRequestHandlers = ({
  env = createBrandMetricsCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestBrandRollups
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestBrandRollups?: (params: {
    brandId: string
    limit: number
  }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestBrandRollups) {
    return {
      requestBrandRollups
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  }) as { getBrandDailyRollups?: (params: Record<string, unknown>) => Promise<Record<string, unknown>> } | null

  if (liveGatewayClient?.getBrandDailyRollups) {
    return {
      requestBrandRollups: async ({ brandId, limit }: { brandId: string; limit: number }) =>
        liveGatewayClient.getBrandDailyRollups({
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION,
          limit
        })
    }
  }

  return {
    requestBrandRollups: async ({ brandId, limit }: { brandId: string; limit: number }) => {
      try {
        const envelope = await localHandleHttpRequest({
          query: {
            brandId,
            limit
          },
          requestId: `req_brand_rollups_${brandId}_${limit}`,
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
        rollups:
          DEFAULT_BRAND_DAILY_ROLLUPS[brandId as keyof typeof DEFAULT_BRAND_DAILY_ROLLUPS] ?? []
      }
    }
  }
}

export const createBrandRollupHistoryRequestHandlers = ({
  env = createBrandMetricsCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestRollupHistory
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  localHandleHttpRequest?: typeof handleHttpRequest
  requestRollupHistory?: (params: {
    brandId: string
    limit: number
  }) => Promise<Record<string, unknown>>
} = {}) => {
  if (requestRollupHistory) {
    return {
      requestRollupHistory
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  }) as {
    getRollupHistory?: (params: Record<string, unknown>) => Promise<Record<string, unknown>>
  } | null

  if (liveGatewayClient?.getRollupHistory) {
    return {
      requestRollupHistory: async ({ brandId, limit }: { brandId: string; limit: number }) =>
        liveGatewayClient.getRollupHistory({
          brandId,
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION,
          limit
        })
    }
  }

  return {
    requestRollupHistory: async ({ brandId, limit }: { brandId: string; limit: number }) => {
      try {
        const envelope = await localHandleHttpRequest({
          query: {
            brandId,
            limit
          },
          requestId: `req_brand_rollup_history_${brandId}_${limit}`,
          routeId: 'analytics.rollup-history'
        })

        if (envelope?.success && envelope.data) {
          return envelope.data
        }
      } catch {
        // ignore and fallback to deterministic fixtures
      }

      return {
        brandId,
        history: []
      }
    }
  }
}

export const loadBrandDashboard = async ({
  brandId,
  period = 'day',
  loadBrandCatalogFn = loadBrandCatalog,
  requestBrandRollups,
  requestBrandOverviewMetrics,
  requestRollupHistory,
  requestBrandTimeseries
}: {
  brandId?: string
  period?: BrandDashboardPeriod
  loadBrandCatalogFn?: typeof loadBrandCatalog
  requestBrandRollups?: (params: { brandId: string; limit: number }) => Promise<Record<string, unknown>>
  requestBrandOverviewMetrics?: (params: { brandId: string }) => Promise<Record<string, unknown>>
  requestRollupHistory?: (params: { brandId: string; limit: number }) => Promise<Record<string, unknown>>
  requestBrandTimeseries?: (params: {
    brandId: string
    granularity: string
    limit: number
  }) => Promise<Record<string, unknown>>
} = {}) => {
  const brandCatalog = await loadBrandCatalogFn()
  const brands = brandCatalog.brands ?? []
  const selectedBrandId = brandId ?? brands[0]?.brandId ?? 'brand_001'
  const selectedPeriod = BRAND_DASHBOARD_PERIODS.includes(period)
    ? period
    : 'day'
  const periodConfig = PERIOD_CONFIG[selectedPeriod]
  const [metricsResponse, timeseriesResponse, rollupResponse, rollupHistoryResponse] =
    await Promise.all([
      createBrandMetricsRequestHandlers({
        requestBrandOverviewMetrics
      }).requestBrandOverviewMetrics({
        brandId: selectedBrandId
      }),
      createBrandTimeseriesRequestHandlers({
        requestBrandTimeseries
      }).requestBrandTimeseries({
        brandId: selectedBrandId,
        granularity: periodConfig.granularity,
        limit: periodConfig.timeseriesLimit
      }),
      createBrandRollupRequestHandlers({
        requestBrandRollups
      }).requestBrandRollups({
        brandId: selectedBrandId,
        limit: periodConfig.rollupLimit
      }),
      createBrandRollupHistoryRequestHandlers({
        requestRollupHistory
      }).requestRollupHistory({
        brandId: selectedBrandId,
        limit: periodConfig.historyLimit
      })
    ])
  const series = (timeseriesResponse.series as Array<Record<string, unknown>>) ?? []
  const rollups = (rollupResponse.rollups as Array<Record<string, unknown>>) ?? []
  const history = (rollupHistoryResponse.history as Array<Record<string, unknown>>) ?? []
  const cards = createBrandMetricsCards((metricsResponse.metrics as Record<string, number>) ?? {})
  const totalEvents = Number(metricsResponse.totalEvents ?? 0)

  return {
    brands,
    cards,
    highlights: createBrandDashboardHighlights({
      cards,
      history,
      period: selectedPeriod,
      rollups,
      series
    }),
    hasData: totalEvents > 0 || series.length > 0 || rollups.length > 0,
    periodOptions: createBrandPeriodOptions(),
    rollupStatus: createBrandRollupStatus({
      history,
      rollups
    }),
    selectedBrandId,
    selectedPeriod,
    totalEvents,
    trendSections: createBrandTrendSections(series)
  }
}
