const DEFAULT_COLLECTION = 'brand_runtime_configs'
const DEFAULT_TEMPLATE_GRANT_COLLECTION = 'brand_template_grants'
const DEFAULT_BRAND_COLLECTION = 'brands'
const DEFAULT_EVENTS_COLLECTION = 'events_raw'
const DEFAULT_ROLLUP_COLLECTION = 'events_daily_rollups'
const DEFAULT_PLATFORM_SNAPSHOT_COLLECTION = 'analytics_platform_snapshots'
const DEFAULT_ROLLUP_RUN_COLLECTION = 'analytics_rollup_runs_phase1'
const GATEWAY_BUILD_ID = '2026-03-16-phase1-parallel-slices'
const DEFAULT_TEMPLATE_GRANTS = {
  brand_001: [
    {
      status: 'active',
      templateId: 'classic-landing'
    },
    {
      status: 'active',
      templateId: 'mountain-story'
    },
    {
      status: 'revoked',
      templateId: 'flash-sale'
    }
  ],
  brand_002: [
    {
      status: 'active',
      templateId: 'coastal-story'
    },
    {
      status: 'active',
      templateId: 'tea-card-grid'
    }
  ]
}
const TEMPLATE_NAME_MAP = {
  'classic-landing': '经典品牌主页',
  'coastal-story': '海岸叙事模板',
  'flash-sale': '快闪促销模板',
  'mountain-story': '山野故事模板',
  'tea-card-grid': '茶卡片宫格模板'
}

const parseBody = (event = {}) => {
  if (!event.body) {
    return event
  }

  if (typeof event.body === 'string') {
    try {
      return JSON.parse(event.body)
    } catch (_error) {
      return {}
    }
  }

  return event.body
}

const createErrorResponse = ({ code, message, status = 400, hint }) => ({
  error: {
    code,
    ...(hint ? { hint } : {}),
    message
  },
  status,
  success: false
})

const createTemplateGrantForbiddenResponse = () =>
  createErrorResponse({
    code: 'template_grant_forbidden',
    hint: '请先在模板授权中启用对应模板后再保存或发布配置',
    message: '当前品牌未授权使用该模板',
    status: 403
  })

const createNotFoundResponse = ({ documentId }) =>
  createErrorResponse({
    code: 'runtime_config_not_found',
    message: `未找到运行时配置文档 ${documentId}`,
    status: 404
  })

const createSuccessResponse = ({ data }) => ({
  data,
  success: true
})

const createGatewayBuildInfo = ({ now }) => ({
  buildId: GATEWAY_BUILD_ID,
  generatedAt: now,
  supportedActions: [
    'collectEvents',
    'getBrandDailyRollups',
    'getBrandOverviewMetrics',
    'getBrandTimeseriesMetrics',
    'getPlatformOverviewMetrics',
    'getRollupHistory',
    'getRollupSchedulerStatus',
    'runDailyRollups'
  ]
})

const createRuntimeConfigDocumentId = ({ brandId, sourceMode, version }) =>
  `${sourceMode}_${brandId}_v${version}`

const createPreflightChecklistItem = ({ code, detail, label, passed }) => ({
  code,
  detail,
  label,
  passed
})

const toArray = (value) => (Array.isArray(value) ? value : value ? [value] : [])

const getDocumentFromResult = (result) => result?.data?.[0] ?? result?.data ?? null

const sortVersionsDesc = (versions) => [...versions].sort((left, right) => right - left)
const normalizeTemplateGrantDocument = (document = {}) => ({
  brandId: document.brandId,
  status: document.status ?? 'revoked',
  templateId: document.templateId,
  templateName: document.templateName ?? TEMPLATE_NAME_MAP[document.templateId] ?? document.templateId
})

const toIsoDate = (timestamp) => timestamp.slice(0, 10)

const toHour = (timestamp) => new Date(timestamp).getUTCHours()

const toBoolean = (value) => value === true || value === 'true' || value === 1 || value === '1'

const createRollupRunId = ({ brandId, now }) =>
  `rollup_${now.replace(/[^0-9]/g, '')}_${brandId ?? 'all'}`

const createEventDocumentId = ({ record = {}, index = 0 }) =>
  record.documentId ?? `${record.request_id ?? 'req_unknown'}_${index}`

const normalizeRawEventRecord = ({ now, record = {} }) => ({
  brand_id: record.brand_id,
  client_id: record.client_id,
  date: record.date ?? (record.timestamp ? toIsoDate(record.timestamp) : now.slice(0, 10)),
  documentId: record.documentId,
  event: record.event,
  hour: record.hour ?? (record.timestamp ? toHour(record.timestamp) : new Date(now).getUTCHours()),
  properties: record.properties ?? {},
  request_id: record.request_id,
  server_timestamp: record.server_timestamp ?? now,
  timestamp: record.timestamp,
  user_id: record.user_id
})

const evaluateRuntimeConfigPreflight = ({
  brandId,
  runtimeConfig = {},
  templateId,
  templateGrantDocuments
}) => {
  const brand = runtimeConfig.brand ?? {}
  const modules = Array.isArray(runtimeConfig.modules) ? runtimeConfig.modules : []
  const templateGrant = templateGrantDocuments.find((grant) => grant.templateId === templateId)

  const items = [
    createPreflightChecklistItem({
      code: 'template-grant',
      detail:
        templateGrant?.status === 'active'
          ? `模板 ${templateId} 已授权，可继续发布。`
          : `模板 ${templateId || '未选择'} 当前未授权，发布会被拦截。`,
      label: '模板授权',
      passed: templateGrant?.status === 'active'
    }),
    createPreflightChecklistItem({
      code: 'brand-name',
      detail: brand.name ? `品牌名称：${brand.name}` : '请先完善品牌名称。',
      label: '品牌名称',
      passed: Boolean(brand.name)
    }),
    createPreflightChecklistItem({
      code: 'brand-slogan',
      detail: brand.slogan ? `品牌标语：${brand.slogan}` : '请先完善品牌标语。',
      label: '品牌标语',
      passed: Boolean(brand.slogan)
    }),
    createPreflightChecklistItem({
      code: 'ai-name',
      detail: brand.aiName ? `AI 名称：${brand.aiName}` : '请先完善 AI 名称。',
      label: 'AI 名称',
      passed: Boolean(brand.aiName)
    }),
    createPreflightChecklistItem({
      code: 'ai-welcome',
      detail: brand.aiWelcome ? '品牌欢迎语已填写。' : '请先完善 AI 欢迎语。',
      label: 'AI 欢迎语',
      passed: Boolean(brand.aiWelcome)
    }),
    createPreflightChecklistItem({
      code: 'modules',
      detail: modules.length > 0 ? `已配置 ${modules.length} 个 runtime 模块。` : '请先启用至少一个 runtime 模块。',
      label: '模块配置',
      passed: modules.length > 0
    })
  ]

  return {
    blockingCount: items.filter((item) => !item.passed).length,
    brandId,
    items,
    ready: items.every((item) => item.passed)
  }
}

const listTemplateGrantDocuments = async ({
  brandId,
  templateGrantCollection,
  templateGrantsByBrand
}) => {
  const result = await templateGrantCollection.where({ brandId }).get()
  const collectionDocuments = toArray(result?.data)

  if (collectionDocuments.length > 0) {
    return collectionDocuments.map((document) => normalizeTemplateGrantDocument(document))
  }

  return (templateGrantsByBrand[brandId] ?? []).map((document) => ({
    brandId,
    ...normalizeTemplateGrantDocument(document)
  }))
}

const createVersionSummary = ({ brandId, documents }) => {
  const draftVersions = sortVersionsDesc(
    documents.filter((item) => item.sourceMode === 'draft').map((item) => Number(item.version))
  )
  const publishedVersions = sortVersionsDesc(
    documents.filter((item) => item.sourceMode === 'published').map((item) => Number(item.version))
  )

  return {
    brandId,
    draftVersions,
    latestDraftVersion: draftVersions[0] ?? null,
    latestPublishedVersion: publishedVersions[0] ?? null,
    publishedVersions
  }
}

const createBrandCatalogSummary = ({ documents }) => {
  const grouped = documents.reduce((accumulator, document) => {
    if (!document?.brandId) {
      return accumulator
    }

    const bucket = accumulator.get(document.brandId) ?? []
    bucket.push(document)
    accumulator.set(document.brandId, bucket)
    return accumulator
  }, new Map())

  const brands = [...grouped.entries()]
    .map(([brandId, brandDocuments]) => {
      const versions = createVersionSummary({
        brandId,
        documents: brandDocuments
      })
      const latestDocument =
        brandDocuments.find((item) => item.sourceMode === 'draft' && item.version === versions.latestDraftVersion) ??
        brandDocuments.find((item) => item.sourceMode === 'published' && item.version === versions.latestPublishedVersion) ??
        brandDocuments[0]

      return {
        brandId,
        brandName:
          latestDocument?.brandName ??
          latestDocument?.runtimeConfig?.brand?.name ??
          `${brandId} 品牌`,
        latestDraftVersion: versions.latestDraftVersion,
        latestPublishedVersion: versions.latestPublishedVersion,
        status: 'active',
        templateId: latestDocument?.templateId ?? latestDocument?.template_id ?? 'unknown-template'
      }
    })
    .sort((left, right) => left.brandId.localeCompare(right.brandId))

  return {
    brands,
    total: brands.length
  }
}

const createBrandCatalogSummaryFromCollections = ({
  brandDocuments,
  runtimeDocuments
}) => {
  const runtimeDocumentsByBrand = runtimeDocuments.reduce((accumulator, document) => {
    if (!document?.brandId) {
      return accumulator
    }

    const bucket = accumulator.get(document.brandId) ?? []
    bucket.push(document)
    accumulator.set(document.brandId, bucket)
    return accumulator
  }, new Map())

  const brands = brandDocuments
    .map((brand) => {
      const versions = createVersionSummary({
        brandId: brand.brandId,
        documents: runtimeDocumentsByBrand.get(brand.brandId) ?? []
      })

      return {
        brandId: brand.brandId,
        brandName: brand.brandName ?? `${brand.brandId} 品牌`,
        latestDraftVersion: versions.latestDraftVersion,
        latestPublishedVersion: versions.latestPublishedVersion,
        status: brand.status ?? 'active',
        templateId: brand.templateId ?? 'unknown-template'
      }
    })
    .sort((left, right) => left.brandId.localeCompare(right.brandId))

  return {
    brands,
    total: brands.length
  }
}

const countByEvent = (documents, eventName) =>
  documents.filter((document) => document.event === eventName).length

const createBrandOverviewMetrics = ({
  brandId,
  eventDocuments
}) => {
  const scopedDocuments = eventDocuments.filter((document) => document.brand_id === brandId)
  const userIds = new Set(scopedDocuments.map((document) => document.user_id).filter(Boolean))

  return {
    brandId,
    metrics: {
      aiChatCount: countByEvent(scopedDocuments, 'ai_chat'),
      couponUseCount: countByEvent(scopedDocuments, 'coupon_use'),
      lotteryDrawCount: countByEvent(scopedDocuments, 'lottery_draw'),
      phoneBindCount: countByEvent(scopedDocuments, 'phone_bind'),
      pv: countByEvent(scopedDocuments, 'page_view'),
      quizCompleteCount: countByEvent(scopedDocuments, 'quiz_complete'),
      scanCount: countByEvent(scopedDocuments, 'scan'),
      uv: userIds.size
    },
    totalEvents: scopedDocuments.length
  }
}

const createBrandTimeseriesMetrics = ({
  brandId,
  eventDocuments,
  granularity = 'hour',
  limit = 6
}) => {
  const scopedDocuments = eventDocuments.filter(
    (document) => document.brand_id === brandId && typeof document.timestamp === 'string'
  )
  const buckets = scopedDocuments.reduce((accumulator, document) => {
    const bucket =
      granularity === 'day'
        ? document.timestamp.slice(0, 10)
        : `${document.timestamp.slice(0, 13)}:00:00Z`

    const bucketDocuments = accumulator.get(bucket) ?? []
    bucketDocuments.push(document)
    accumulator.set(bucket, bucketDocuments)
    return accumulator
  }, new Map())

  const series = [...buckets.entries()]
    .sort(([leftBucket], [rightBucket]) => leftBucket.localeCompare(rightBucket))
    .slice(-limit)
    .map(([bucket, bucketDocuments]) => ({
      bucket,
      label: granularity === 'day' ? bucket : bucket.slice(11, 16),
      metrics: {
        aiChatCount: countByEvent(bucketDocuments, 'ai_chat'),
        couponUseCount: countByEvent(bucketDocuments, 'coupon_use'),
        lotteryDrawCount: countByEvent(bucketDocuments, 'lottery_draw'),
        phoneBindCount: countByEvent(bucketDocuments, 'phone_bind'),
        pv: countByEvent(bucketDocuments, 'page_view'),
        quizCompleteCount: countByEvent(bucketDocuments, 'quiz_complete'),
        scanCount: countByEvent(bucketDocuments, 'scan'),
        uv: new Set(bucketDocuments.map((document) => document.user_id).filter(Boolean)).size
      },
      totalEvents: bucketDocuments.length
    }))

  return {
    brandId,
    granularity,
    limit,
    series
  }
}

const createBrandDailyRollups = ({
  brandId,
  eventDocuments,
  limit = 7
}) => {
  const scopedDocuments = eventDocuments.filter(
    (document) => document.brand_id === brandId && typeof document.timestamp === 'string'
  )
  const buckets = scopedDocuments.reduce((accumulator, document) => {
    const date = document.timestamp.slice(0, 10)
    const bucketDocuments = accumulator.get(date) ?? []
    bucketDocuments.push(document)
    accumulator.set(date, bucketDocuments)
    return accumulator
  }, new Map())

  const rollups = [...buckets.entries()]
    .sort(([leftDate], [rightDate]) => leftDate.localeCompare(rightDate))
    .slice(-limit)
    .map(([date, bucketDocuments]) => ({
      brandId,
      date,
      metrics: {
        aiChatCount: countByEvent(bucketDocuments, 'ai_chat'),
        couponUseCount: countByEvent(bucketDocuments, 'coupon_use'),
        lotteryDrawCount: countByEvent(bucketDocuments, 'lottery_draw'),
        phoneBindCount: countByEvent(bucketDocuments, 'phone_bind'),
        pv: countByEvent(bucketDocuments, 'page_view'),
        quizCompleteCount: countByEvent(bucketDocuments, 'quiz_complete'),
        scanCount: countByEvent(bucketDocuments, 'scan'),
        uv: new Set(bucketDocuments.map((document) => document.user_id).filter(Boolean)).size
      },
      totalEvents: bucketDocuments.length
    }))

  return {
    brandId,
    limit,
    rollups
  }
}

const createPlatformOverviewMetrics = ({
  eventDocuments
}) => {
  const brandBuckets = eventDocuments.reduce((accumulator, document) => {
    if (!document.brand_id) {
      return accumulator
    }

    const bucketDocuments = accumulator.get(document.brand_id) ?? []
    bucketDocuments.push(document)
    accumulator.set(document.brand_id, bucketDocuments)
    return accumulator
  }, new Map())

  const metrics = {
    aiChatCount: countByEvent(eventDocuments, 'ai_chat'),
    couponUseCount: countByEvent(eventDocuments, 'coupon_use'),
    lotteryDrawCount: countByEvent(eventDocuments, 'lottery_draw'),
    phoneBindCount: countByEvent(eventDocuments, 'phone_bind'),
    pv: countByEvent(eventDocuments, 'page_view'),
    quizCompleteCount: countByEvent(eventDocuments, 'quiz_complete'),
    scanCount: countByEvent(eventDocuments, 'scan'),
    uv: new Set(eventDocuments.map((document) => document.user_id).filter(Boolean)).size
  }

  const topBrands = [...brandBuckets.entries()]
    .map(([bucketBrandId, bucketDocuments]) => ({
      brandId: bucketBrandId,
      latestDate: [...bucketDocuments]
        .map((document) => document.timestamp?.slice(0, 10))
        .filter(Boolean)
        .sort()
        .at(-1) ?? null,
      totalEvents: bucketDocuments.length
    }))
    .sort((left, right) => right.totalEvents - left.totalEvents)
    .slice(0, 3)

  return {
    activeBrands: brandBuckets.size,
    metrics,
    topBrands,
    totalEvents: eventDocuments.length
  }
}

const createNextRollupRunAt = ({ now, scheduledHour = 2 }) => {
  const nextRun = new Date(now)
  nextRun.setUTCHours(scheduledHour, 0, 0, 0)

  if (nextRun.getTime() <= now.getTime()) {
    nextRun.setUTCDate(nextRun.getUTCDate() + 1)
  }

  return nextRun.toISOString()
}

const createRollupSchedulerStatus = ({
  collection = DEFAULT_EVENTS_COLLECTION,
  eventDocuments = [],
  runDocuments = [],
  now,
  scheduledHour = 2
}) => {
  const lastEventDate =
    [...eventDocuments]
      .map((document) => document.timestamp?.slice(0, 10))
      .filter(Boolean)
      .sort()
      .at(-1) ?? null
  const todayDate = now.slice(0, 10)
  const lagDays = lastEventDate
    ? Math.max(
        0,
        Math.round(
          (new Date(`${todayDate}T00:00:00.000Z`).getTime() -
            new Date(`${lastEventDate}T00:00:00.000Z`).getTime()) /
            86400000
        )
      )
    : 0

  const sortedRunDocuments = [...runDocuments]
    .filter((document) => typeof document.finishedAt === 'string')
    .sort((left, right) => right.finishedAt.localeCompare(left.finishedAt))
  const lastSuccessAt =
    sortedRunDocuments.find((document) => document.status === 'success')?.finishedAt ?? null
  const lastFailureAt =
    sortedRunDocuments.find((document) => document.status === 'failed')?.finishedAt ?? null

  return {
    collection,
    lagDays,
    lastFailureAt,
    lastSuccessAt,
    lastEventDate,
    nextRunAt: createNextRollupRunAt({
      now: new Date(now),
      scheduledHour
    }),
    pendingDates: lagDays > 0 ? [todayDate] : [],
    recommendedAction: lagDays > 0 ? 'run_daily_rollup' : 'idle',
    schedulerEnabled: true,
    totalRawEvents: eventDocuments.length
  }
}

const createRollupHistory = ({
  runDocuments = [],
  brandId,
  limit = 10,
  runCollection = DEFAULT_ROLLUP_RUN_COLLECTION
}) => {
  const filteredDocuments = runDocuments.filter((document) =>
    brandId ? document.brandId === brandId : true
  )
  const items = [...filteredDocuments]
    .sort((left, right) => {
      const leftKey = left.finishedAt ?? left.startedAt ?? ''
      const rightKey = right.finishedAt ?? right.startedAt ?? ''
      return rightKey.localeCompare(leftKey)
    })
    .slice(0, limit)

  return {
    collection: runCollection,
    items,
    limit,
    total: filteredDocuments.length
  }
}

const createScopedEventDocuments = ({
  eventDocuments = [],
  brandId,
  dateFrom,
  dateTo
}) =>
  eventDocuments.filter((document) => {
    if (brandId && document.brand_id !== brandId) {
      return false
    }

    const eventDate = document.timestamp?.slice(0, 10)
    if (!eventDate) {
      return false
    }

    if (dateFrom && eventDate < dateFrom) {
      return false
    }

    if (dateTo && eventDate > dateTo) {
      return false
    }

    return true
  })

const createDailyRollupExecutionResult = ({
  brandId,
  collection = DEFAULT_EVENTS_COLLECTION,
  dateFrom,
  dateTo,
  forceRebuild = false,
  eventDocuments = [],
  runCollection = DEFAULT_ROLLUP_RUN_COLLECTION,
  runId,
  now
}) => {
  const brandIds = [...new Set(eventDocuments.map((document) => document.brand_id).filter(Boolean))].sort()
  const snapshots = brandIds.flatMap((brandId) =>
    createBrandDailyRollups({
      brandId,
      eventDocuments,
      limit: 365
    }).rollups
  )

  return {
    generatedAt: now,
    platformSnapshot: {
      ...createPlatformOverviewMetrics({
        eventDocuments
      }),
      date: now.slice(0, 10)
    },
    run: {
      brandId: brandId ?? null,
      collection,
      dateFrom: dateFrom ?? null,
      dateTo: dateTo ?? null,
      finishedAt: now,
      forceRebuild: Boolean(forceRebuild),
      runCollection,
      runId,
      startedAt: now,
      status: 'success'
    },
    rollupCount: snapshots.length,
    snapshots
  }
}

const createRollupRunRecord = ({ execution }) => ({
  ...execution.run,
  generatedAt: execution.generatedAt,
  platformTotalEvents: execution.platformSnapshot.totalEvents,
  rollupCount: execution.rollupCount
})

const createAdminActivityItems = ({
  brandId,
  brandDocuments,
  runtimeDocuments,
  templateGrantDocuments
}) => {
  const brands = createBrandCatalogSummaryFromCollections({
    brandDocuments,
    runtimeDocuments
  }).brands
  const brandMap = new Map(brands.map((brand) => [brand.brandId, brand.brandName]))
  const versionStates = brands.map((brand) =>
    createVersionSummary({
      brandId: brand.brandId,
      documents: runtimeDocuments.filter((document) => document.brandId === brand.brandId)
    })
  )
  const templateGrantGroups = brands.map((brand) => ({
    brandId: brand.brandId,
    grants: templateGrantDocuments.filter((grant) => grant.brandId === brand.brandId)
  }))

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

  const revokedGrantEntries = templateGrantGroups.flatMap((group) =>
    group.grants
      .filter((grant) => grant.status === 'revoked')
      .map((grant) => ({
        badge: '风险',
        brandId: group.brandId,
        brandName: brandMap.get(group.brandId) ?? group.brandId,
        detail: `模板「${grant.templateName}」已吊销，后续使用该模板发布会被拦截。`,
        testId: `brand-admin-activity-grant-${group.brandId}`,
        title: '模板授权影响发布'
      }))
  )

  const items = [...versionEntries, ...revokedGrantEntries]

  return {
    brandId,
    items: brandId ? items.filter((item) => item.brandId === brandId) : items
  }
}

const createDraftDocument = ({ body, brandId, collection, now }) => {
  const version = Number(body.version ?? 1)
  const runtimeConfig = body.runtimeConfig ?? {}
  const brandName = runtimeConfig.brand?.name ?? body.brandName ?? `${brandId} 草稿品牌`
  const slogan = runtimeConfig.brand?.slogan ?? body.slogan ?? '请完善品牌标语'
  const templateId = body.templateId ?? `draft-${brandId}`

  return {
    brandId,
    brandName,
    collection,
    documentId: createRuntimeConfigDocumentId({
      brandId,
      sourceMode: 'draft',
      version
    }),
    runtimeConfig,
    slogan,
    sourceMode: 'draft',
    templateId,
    updatedAt: now,
    version
  }
}

const isTemplateGrantActive = ({ brandId, templateGrantsByBrand, templateId }) => {
  if (!templateId) {
    return true
  }

  const brandGrants = templateGrantsByBrand[brandId] ?? []
  return brandGrants.some((grant) => grant.templateId === templateId && grant.status === 'active')
}

const createGatewayActionHandler = ({
  templateGrantsByBrand = DEFAULT_TEMPLATE_GRANTS,
  getDatabase = () =>
    require('@cloudbase/node-sdk')
      .init({
        env: process.env.TCB_ENV || process.env.SCF_NAMESPACE
      })
      .database()
} = {}) => async (event = {}) => {
  const body = parseBody(event)
  const action = body.action ?? 'getDocument'
  const collection = body.collection ?? DEFAULT_COLLECTION
  const templateGrantCollectionName =
    body.templateGrantCollection ?? DEFAULT_TEMPLATE_GRANT_COLLECTION
  const brandCollectionName = body.brandCollection ?? DEFAULT_BRAND_COLLECTION
  const eventsCollectionName = body.eventsCollection ?? DEFAULT_EVENTS_COLLECTION
  const rollupCollectionName = body.rollupCollection ?? DEFAULT_ROLLUP_COLLECTION
  const rollupRunCollectionName = body.rollupRunCollection ?? DEFAULT_ROLLUP_RUN_COLLECTION
  const platformSnapshotCollectionName =
    body.platformSnapshotCollection ?? DEFAULT_PLATFORM_SNAPSHOT_COLLECTION
  const brandId = body.brandId ?? body.brand_id
  const documentId =
    body.documentId ??
    (brandId && body.version && body.sourceMode
      ? createRuntimeConfigDocumentId({
          brandId,
          sourceMode: body.sourceMode,
          version: Number(body.version)
        })
      : null)
  const db = getDatabase()
  const runtimeCollection = db.collection(collection)
  const templateGrantCollection = db.collection(templateGrantCollectionName)
  const brandCollection = db.collection(brandCollectionName)
  const eventsCollection = db.collection(eventsCollectionName)
  const rollupCollection = db.collection(rollupCollectionName)
  const rollupRunCollection = db.collection(rollupRunCollectionName)
  const platformSnapshotCollection = db.collection(platformSnapshotCollectionName)
  const now = body.now ?? new Date().toISOString()

  if (action === 'getDocument') {
    if (!documentId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'documentId 为必填参数'
      })
    }

    const result = await runtimeCollection.doc(documentId).get()
    const document = getDocumentFromResult(result)

    if (!document) {
      return createNotFoundResponse({
        documentId
      })
    }

    return createSuccessResponse({
      data: {
        document
      }
    })
  }

  if (action === 'listVersions') {
    if (!brandId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 为必填参数'
      })
    }

    const result = await runtimeCollection.where({ brandId }).get()
    const documents = toArray(result?.data)

    return createSuccessResponse({
      data: createVersionSummary({
        brandId,
        documents
      })
    })
  }

  if (action === 'listBrands') {
    const [brandResult, runtimeResult] = await Promise.all([
      brandCollection.where({}).get(),
      runtimeCollection.where({}).get()
    ])
    const brandDocuments = toArray(brandResult?.data)
    const runtimeDocuments = toArray(runtimeResult?.data)

    if (brandDocuments.length > 0) {
      return createSuccessResponse({
        data: createBrandCatalogSummaryFromCollections({
          brandDocuments,
          runtimeDocuments
        })
      })
    }

    return createSuccessResponse({
      data: createBrandCatalogSummary({
        documents: runtimeDocuments
      })
    })
  }

  if (action === 'updateBrandStatus') {
    if (!brandId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 为必填参数'
      })
    }

    if (!['active', 'suspended'].includes(body.status)) {
      return createErrorResponse({
        code: 'invalid_brand_status',
        message: `不支持的品牌状态: ${body.status}`,
        status: 422
      })
    }

    const brandDocumentResult = await brandCollection.doc(brandId).get()
    const existingBrandDocument =
      getDocumentFromResult(brandDocumentResult) ??
      {
        brandId,
        brandName: `${brandId} 品牌`,
        status: 'active',
        templateId: 'unknown-template'
      }

    const nextBrandDocument = {
      ...existingBrandDocument,
      brandId,
      status: body.status
    }

    await brandCollection.doc(brandId).set(nextBrandDocument)

    const runtimeResult = await runtimeCollection.where({ brandId }).get()
    const runtimeDocuments = toArray(runtimeResult?.data)
    const versionSummary = createVersionSummary({
      brandId,
      documents: runtimeDocuments
    })

    return createSuccessResponse({
      data: {
        brand: {
          ...nextBrandDocument,
          latestDraftVersion: versionSummary.latestDraftVersion,
          latestPublishedVersion: versionSummary.latestPublishedVersion
        },
        updated: true
      }
    })
  }

  if (action === 'listTemplateGrants') {
    if (!brandId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 为必填参数'
      })
    }

    const grants = await listTemplateGrantDocuments({
      brandId,
      templateGrantCollection,
      templateGrantsByBrand
    })

    return createSuccessResponse({
      data: {
        brandId,
        grants,
        total: grants.length
      }
    })
  }

  if (action === 'listAdminActivities') {
    const [brandResult, runtimeResult, templateGrantResult] = await Promise.all([
      brandCollection.where({}).get(),
      runtimeCollection.where({}).get(),
      templateGrantCollection.where({}).get()
    ])

    return createSuccessResponse({
      data: createAdminActivityItems({
        brandDocuments: toArray(brandResult?.data),
        brandId,
        runtimeDocuments: toArray(runtimeResult?.data),
        templateGrantDocuments: toArray(templateGrantResult?.data).map((document) =>
          normalizeTemplateGrantDocument(document)
        )
      })
    })
  }

  if (action === 'getBrandOverviewMetrics') {
    if (!brandId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 为必填参数'
      })
    }

    const result = await eventsCollection.where({ brand_id: brandId }).get()

    return createSuccessResponse({
      data: createBrandOverviewMetrics({
        brandId,
        eventDocuments: toArray(result?.data)
      })
    })
  }

  if (action === 'getBrandDailyRollups') {
    if (!brandId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 为必填参数'
      })
    }

    const result = await eventsCollection.where({ brand_id: brandId }).get()

    return createSuccessResponse({
      data: createBrandDailyRollups({
        brandId,
        eventDocuments: toArray(result?.data),
        limit: Number(body.limit ?? 7)
      })
    })
  }

  if (action === 'getBrandTimeseriesMetrics') {
    if (!brandId) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 为必填参数'
      })
    }

    const result = await eventsCollection.where({ brand_id: brandId }).get()

    return createSuccessResponse({
      data: createBrandTimeseriesMetrics({
        brandId,
        eventDocuments: toArray(result?.data),
        granularity: body.granularity ?? 'hour',
        limit: Number(body.limit ?? 6)
      })
    })
  }

  if (action === 'getPlatformOverviewMetrics') {
    const result = await eventsCollection.where({}).get()

    return createSuccessResponse({
      data: createPlatformOverviewMetrics({
        eventDocuments: toArray(result?.data)
      })
    })
  }

  if (action === 'getBuildInfo') {
    return createSuccessResponse({
      data: createGatewayBuildInfo({
        now
      })
    })
  }

  if (action === 'getRollupSchedulerStatus') {
    const [eventsResult, runResult] = await Promise.all([
      eventsCollection.where({}).get(),
      rollupRunCollection.where({}).get()
    ])

    return createSuccessResponse({
      data: createRollupSchedulerStatus({
        collection: eventsCollectionName,
        eventDocuments: toArray(eventsResult?.data),
        now,
        runDocuments: toArray(runResult?.data),
        scheduledHour: Number(body.scheduledHour ?? 2)
      })
    })
  }

  if (action === 'getRollupHistory') {
    const runResult = await rollupRunCollection.where({}).get()

    return createSuccessResponse({
      data: createRollupHistory({
        brandId,
        limit: Number(body.limit ?? 10),
        runCollection: rollupRunCollectionName,
        runDocuments: toArray(runResult?.data)
      })
    })
  }

  if (action === 'runDailyRollups') {
    const result = await eventsCollection.where({}).get()
    const scopedEventDocuments = createScopedEventDocuments({
      brandId,
      dateFrom: body.dateFrom,
      dateTo: body.dateTo,
      eventDocuments: toArray(result?.data)
    })
    const runId = createRollupRunId({
      brandId,
      now
    })
    const execution = createDailyRollupExecutionResult({
      brandId,
      collection: eventsCollectionName,
      dateFrom: body.dateFrom,
      dateTo: body.dateTo,
      eventDocuments: scopedEventDocuments,
      forceRebuild: toBoolean(body.forceRebuild),
      now,
      runCollection: rollupRunCollectionName,
      runId
    })

    await Promise.all(
      execution.snapshots.map((snapshot) =>
        rollupCollection.doc(`${snapshot.brandId}_${snapshot.date}`).set({
          ...snapshot,
          collection: rollupCollectionName,
          documentId: `${snapshot.brandId}_${snapshot.date}`,
          generatedAt: execution.generatedAt
        })
      )
    )

    await platformSnapshotCollection.doc(execution.platformSnapshot.date).set({
      ...execution.platformSnapshot,
      collection: platformSnapshotCollectionName,
      documentId: execution.platformSnapshot.date,
      generatedAt: execution.generatedAt
    })

    await rollupRunCollection.doc(runId).set(
      createRollupRunRecord({
        execution
      })
    )

    return createSuccessResponse({
      data: execution
    })
  }

  if (action === 'evaluatePreflight') {
    const templateGrantDocuments = await listTemplateGrantDocuments({
      brandId,
      templateGrantCollection,
      templateGrantsByBrand
    })

    return createSuccessResponse({
      data: evaluateRuntimeConfigPreflight({
        brandId,
        runtimeConfig: body.runtimeConfig,
        templateGrantDocuments,
        templateId: body.templateId
      })
    })
  }

  if (action === 'collectEvents') {
    const inputRecords = Array.isArray(body.records) ? body.records : []

    if (inputRecords.length === 0) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'records 为必填参数，且至少需要一条事件'
      })
    }

    const normalizedRecords = inputRecords.map((record, index) => {
      const normalized = normalizeRawEventRecord({
        now,
        record
      })

      return {
        ...normalized,
        documentId: createEventDocumentId({
          record: normalized,
          index
        })
      }
    })

    await Promise.all(
      normalizedRecords.map((record) =>
        eventsCollection.doc(record.documentId).set(record)
      )
    )

    return createSuccessResponse({
      data: {
        accepted: normalizedRecords.length,
        collection: eventsCollectionName,
        records: normalizedRecords
      }
    })
  }

  if (action === 'updateTemplateGrantStatus') {
    if (!brandId || !body.templateId || !body.status) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId、templateId 与 status 为必填参数'
      })
    }

    const existingGrant = (
      await listTemplateGrantDocuments({
        brandId,
        templateGrantCollection,
        templateGrantsByBrand
      })
    ).find((grant) => grant.templateId === body.templateId)

    if (!existingGrant) {
      return createErrorResponse({
        code: 'template_grant_not_found',
        message: '未找到对应模板授权记录',
        status: 404
      })
    }

    const grantDocumentId = `${brandId}_${body.templateId}`
    const nextGrant = {
      ...existingGrant,
      brandId,
      documentId: grantDocumentId,
      status: body.status,
      templateId: body.templateId,
      templateName:
        existingGrant.templateName ?? TEMPLATE_NAME_MAP[body.templateId] ?? body.templateId,
      updatedAt: now
    }

    await templateGrantCollection.doc(grantDocumentId).set(nextGrant)

    return createSuccessResponse({
      data: {
        brandId,
        grant: normalizeTemplateGrantDocument(nextGrant),
        updated: true
      }
    })
  }

  if (action === 'saveDraft') {
    if (!brandId || !body.version) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 与 version 为必填参数'
      })
    }

    const document = createDraftDocument({
      body,
      brandId,
      collection,
      now
    })

    const isTemplateAllowed = (
      await listTemplateGrantDocuments({
        brandId,
        templateGrantCollection,
        templateGrantsByBrand
      })
    ).some((grant) => grant.templateId === document.templateId && grant.status === 'active')

    if (!isTemplateAllowed) {
      return createTemplateGrantForbiddenResponse()
    }

    await runtimeCollection.doc(document.documentId).set(document)

    return createSuccessResponse({
      data: {
        draftVersion: document.version,
        documentId: document.documentId,
        saved: true,
        templateId: document.templateId
      }
    })
  }

  if (action === 'publishDraft') {
    if (!brandId || !body.version) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 与 version 为必填参数'
      })
    }

    const version = Number(body.version)
    const draftDocumentId = createRuntimeConfigDocumentId({
      brandId,
      sourceMode: 'draft',
      version
    })
    const draftResult = await runtimeCollection.doc(draftDocumentId).get()
    const draftDocument = getDocumentFromResult(draftResult)

    if (!draftDocument) {
      return createErrorResponse({
        code: 'runtime_config_not_found',
        hint: '请先保存对应版本的草稿配置',
        message: '未找到可发布的草稿配置',
        status: 404
      })
    }

    const isTemplateAllowed = (
      await listTemplateGrantDocuments({
        brandId,
        templateGrantCollection,
        templateGrantsByBrand
      })
    ).some((grant) => grant.templateId === draftDocument.templateId && grant.status === 'active')

    if (!isTemplateAllowed) {
      return createTemplateGrantForbiddenResponse()
    }

    const preflightResult = evaluateRuntimeConfigPreflight({
      brandId,
      runtimeConfig: draftDocument.runtimeConfig,
      templateGrantDocuments: await listTemplateGrantDocuments({
        brandId,
        templateGrantCollection,
        templateGrantsByBrand
      }),
      templateId: draftDocument.templateId
    })

    if (!preflightResult.ready) {
      return createErrorResponse({
        code: 'runtime_config_preflight_failed',
        hint: '请先完成发布前检查清单中的阻塞项后再重新发布。',
        message: '当前配置未通过发布前检查',
        status: 422
      })
    }

    const {
      _id: _discardedInternalId,
      ...draftDocumentWithoutInternalId
    } = draftDocument

    const publishedDocument = {
      ...draftDocumentWithoutInternalId,
      documentId: createRuntimeConfigDocumentId({
        brandId,
        sourceMode: 'published',
        version
      }),
      publishedAt: now,
      sourceMode: 'published',
      updatedAt: now
    }

    await runtimeCollection.doc(publishedDocument.documentId).set(publishedDocument)

    return createSuccessResponse({
      data: {
        documentId: publishedDocument.documentId,
        published: true,
        publishedVersion: version,
        templateId: publishedDocument.templateId
      }
    })
  }

  if (action === 'rollbackPublished') {
    if (!brandId || !body.version) {
      return createErrorResponse({
        code: 'invalid_request',
        message: 'brandId 与 version 为必填参数'
      })
    }

    const version = Number(body.version)
    const publishedDocumentId = createRuntimeConfigDocumentId({
      brandId,
      sourceMode: 'published',
      version
    })
    const publishedResult = await runtimeCollection.doc(publishedDocumentId).get()
    const publishedDocument = getDocumentFromResult(publishedResult)

    if (!publishedDocument) {
      return createErrorResponse({
        code: 'runtime_config_not_found',
        hint: '请先确认目标发布版本存在',
        message: '未找到可回滚的发布配置',
        status: 404
      })
    }

    const isTemplateAllowed = (
      await listTemplateGrantDocuments({
        brandId,
        templateGrantCollection,
        templateGrantsByBrand
      })
    ).some((grant) => grant.templateId === publishedDocument.templateId && grant.status === 'active')

    if (!isTemplateAllowed) {
      return createTemplateGrantForbiddenResponse()
    }

    const versionStateResult = await runtimeCollection.where({ brandId }).get()
    const versionState = createVersionSummary({
      brandId,
      documents: toArray(versionStateResult?.data)
    })
    const nextVersion =
      Math.max(versionState.latestDraftVersion ?? 0, versionState.latestPublishedVersion ?? 0) + 1
    const {
      _id: _discardedInternalId,
      ...publishedDocumentWithoutInternalId
    } = publishedDocument

    const rolledBackDocument = {
      ...publishedDocumentWithoutInternalId,
      documentId: createRuntimeConfigDocumentId({
        brandId,
        sourceMode: 'published',
        version: nextVersion
      }),
      rolledBackFromVersion: version,
      sourceMode: 'published',
      updatedAt: now,
      version: nextVersion
    }

    await runtimeCollection.doc(rolledBackDocument.documentId).set(rolledBackDocument)

    return createSuccessResponse({
      data: {
        documentId: rolledBackDocument.documentId,
        published: true,
        publishedVersion: rolledBackDocument.version,
        rolledBackFromVersion: version,
        templateId: rolledBackDocument.templateId
      }
    })
  }

  return createErrorResponse({
    code: 'route_not_found',
    message: `不支持的 action: ${action}`,
    status: 404
  })
}

module.exports = {
  createGatewayActionHandler,
  createRuntimeConfigDocumentId,
  parseBody
}
