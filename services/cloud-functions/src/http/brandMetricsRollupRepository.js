import { DEFAULT_RAW_EVENTS } from './brandMetricsRepository.js'

const EVENT_FIELD_MAP = {
  ai_chat: 'aiChatCount',
  coupon_use: 'couponUseCount',
  lottery_draw: 'lotteryDrawCount',
  page_view: 'pv',
  phone_bind: 'phoneBindCount',
  quiz_complete: 'quizCompleteCount',
  scan: 'scanCount'
}

const createEmptyMetrics = () => ({
  aiChatCount: 0,
  couponUseCount: 0,
  lotteryDrawCount: 0,
  phoneBindCount: 0,
  pv: 0,
  quizCompleteCount: 0,
  scanCount: 0,
  uv: 0
})

const createDateBucket = (timestamp = '') => {
  const parsed = new Date(timestamp)
  if (Number.isNaN(parsed.getTime())) {
    return null
  }

  return timestamp.slice(0, 10)
}

const createNextRunAt = ({ now = new Date(), scheduledHour = 2 }) => {
  const nextRun = new Date(now)
  nextRun.setUTCHours(scheduledHour, 0, 0, 0)

  if (nextRun.getTime() <= now.getTime()) {
    nextRun.setUTCDate(nextRun.getUTCDate() + 1)
  }

  return nextRun.toISOString()
}

const createDaysBetween = ({ fromDate, toDate }) => {
  const from = new Date(`${fromDate}T00:00:00.000Z`)
  const to = new Date(`${toDate}T00:00:00.000Z`)
  return Math.max(0, Math.round((to.getTime() - from.getTime()) / 86400000))
}

const appendEventToMetrics = ({ metrics, record }) => {
  const fieldName = EVENT_FIELD_MAP[record.event]
  if (fieldName) {
    metrics[fieldName] += 1
  }
}

export const createBrandDailyRollups = ({
  brandId,
  limit = 7,
  records = []
}) => {
  const scopedRecords = records.filter(
    (record) => record.brand_id === brandId && typeof record.timestamp === 'string'
  )
  const buckets = scopedRecords.reduce((accumulator, record) => {
    const date = createDateBucket(record.timestamp)
    if (!date) {
      return accumulator
    }

    const bucket = accumulator.get(date) ?? []
    bucket.push(record)
    accumulator.set(date, bucket)
    return accumulator
  }, new Map())

  const rollups = [...buckets.entries()]
    .sort(([leftDate], [rightDate]) => leftDate.localeCompare(rightDate))
    .slice(-limit)
    .map(([date, bucketRecords]) => {
      const metrics = bucketRecords.reduce((accumulator, record) => {
        appendEventToMetrics({
          metrics: accumulator,
          record
        })
        return accumulator
      }, createEmptyMetrics())

      metrics.uv = new Set(bucketRecords.map((record) => record.user_id).filter(Boolean)).size

      return {
        brandId,
        date,
        metrics,
        totalEvents: bucketRecords.length
      }
    })

  return {
    brandId,
    limit,
    rollups
  }
}

export const createPlatformOverviewMetrics = ({
  records = []
}) => {
  const brandBuckets = records.reduce((accumulator, record) => {
    if (!record.brand_id) {
      return accumulator
    }

    const bucket = accumulator.get(record.brand_id) ?? []
    bucket.push(record)
    accumulator.set(record.brand_id, bucket)
    return accumulator
  }, new Map())

  const totals = records.reduce((accumulator, record) => {
    appendEventToMetrics({
      metrics: accumulator,
      record
    })
    return accumulator
  }, createEmptyMetrics())
  totals.uv = new Set(records.map((record) => record.user_id).filter(Boolean)).size

  const topBrands = [...brandBuckets.entries()]
    .map(([brandId, brandRecords]) => {
      const latestDate = [...brandRecords]
        .map((record) => createDateBucket(record.timestamp))
        .filter(Boolean)
        .sort()
        .at(-1) ?? null

      return {
        brandId,
        latestDate,
        totalEvents: brandRecords.length
      }
    })
    .sort((left, right) => right.totalEvents - left.totalEvents)
    .slice(0, 3)

  return {
    activeBrands: brandBuckets.size,
    metrics: totals,
    topBrands,
    totalEvents: records.length
  }
}

export const createRollupSchedulerStatus = ({
  collection = 'events_raw',
  now = '2026-03-16T12:00:00.000Z',
  records = [],
  scheduledHour = 2,
  schedulerEnabled = true
}) => {
  const nowDate = new Date(now)
  const lastEventDate =
    [...records]
      .map((record) => createDateBucket(record.timestamp))
      .filter(Boolean)
      .sort()
      .at(-1) ?? null
  const todayDate = nowDate.toISOString().slice(0, 10)
  const lagDays = lastEventDate ? createDaysBetween({ fromDate: lastEventDate, toDate: todayDate }) : 0
  const pendingDates = lagDays > 0 ? [todayDate] : []

  return {
    collection,
    lagDays,
    lastEventDate,
    nextRunAt: createNextRunAt({
      now: nowDate,
      scheduledHour
    }),
    pendingDates,
    recommendedAction: pendingDates.length > 0 ? 'run_daily_rollup' : 'idle',
    schedulerEnabled,
    totalRawEvents: records.length
  }
}

export const createRollupExecutionResult = ({
  now = '2026-03-16T12:00:00.000Z',
  records = []
}) => {
  const brandIds = [...new Set(records.map((record) => record.brand_id).filter(Boolean))].sort()
  const snapshots = brandIds.flatMap((brandId) =>
    createBrandDailyRollups({
      brandId,
      limit: 365,
      records
    }).rollups
  )

  return {
    generatedAt: now,
    platformSnapshot: {
      ...createPlatformOverviewMetrics({
        records
      }),
      date: now.slice(0, 10)
    },
    rollupCount: snapshots.length,
    snapshots
  }
}

export const createDefaultBrandMetricsRollupRepository = ({
  eventDocuments = DEFAULT_RAW_EVENTS
} = {}) => ({
  getBrandDailyRollups: ({ brandId, limit }) =>
    createBrandDailyRollups({
      brandId,
      limit,
      records: eventDocuments
    }),
  getPlatformOverview: () =>
    createPlatformOverviewMetrics({
      records: eventDocuments
    }),
  getRollupSchedulerStatus: () =>
    createRollupSchedulerStatus({
      records: eventDocuments
    }),
  runDailyRollups: ({ now }) =>
    createRollupExecutionResult({
      now,
      records: eventDocuments
    })
})
