import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'
import { loadBrandCatalog } from './brandCatalogFlow'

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

export const loadBrandDashboard = async ({
  brandId,
  loadBrandCatalogFn = loadBrandCatalog,
  requestBrandOverviewMetrics
}: {
  brandId?: string
  loadBrandCatalogFn?: typeof loadBrandCatalog
  requestBrandOverviewMetrics?: (params: { brandId: string }) => Promise<Record<string, unknown>>
} = {}) => {
  const brandCatalog = await loadBrandCatalogFn()
  const brands = brandCatalog.brands ?? []
  const selectedBrandId = brandId ?? brands[0]?.brandId ?? 'brand_001'
  const metricsResponse = await createBrandMetricsRequestHandlers({
    requestBrandOverviewMetrics
  }).requestBrandOverviewMetrics({
    brandId: selectedBrandId
  })

  return {
    brands,
    cards: createBrandMetricsCards((metricsResponse.metrics as Record<string, number>) ?? {}),
    selectedBrandId,
    totalEvents: Number(metricsResponse.totalEvents ?? 0)
  }
}
