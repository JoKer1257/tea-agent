import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'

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

export const createSuperPlatformRequestHandlers = ({
  env = createSuperPlatformCloudBaseEnv(import.meta.env),
  fetchImpl,
  requestPlatformOverview
}: {
  env?: Record<string, string>
  fetchImpl?: typeof fetch
  requestPlatformOverview?: () => Promise<Record<string, unknown>>
} = {}) => {
  if (requestPlatformOverview) {
    return {
      requestPlatformOverview
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  }) as { getPlatformOverviewMetrics?: (params: Record<string, unknown>) => Promise<Record<string, unknown>> } | null

  if (liveGatewayClient?.getPlatformOverviewMetrics) {
    return {
      requestPlatformOverview: async () =>
        liveGatewayClient.getPlatformOverviewMetrics({
          envId: env.CLOUDBASE_ENV_ID,
          eventsCollection: env.CLOUDBASE_EVENTS_COLLECTION
        })
    }
  }

  return {
    requestPlatformOverview: async () => DEFAULT_PLATFORM_OVERVIEW
  }
}

export const loadSuperPlatformDashboard = async ({
  requestPlatformOverview
}: {
  requestPlatformOverview?: () => Promise<Record<string, unknown>>
} = {}) => {
  const overview = await createSuperPlatformRequestHandlers({
    requestPlatformOverview
  }).requestPlatformOverview()

  return {
    alerts: createPlatformAlerts(overview),
    cards: createPlatformCards(overview),
    overview,
    topBrands: overview.topBrands ?? []
  }
}
