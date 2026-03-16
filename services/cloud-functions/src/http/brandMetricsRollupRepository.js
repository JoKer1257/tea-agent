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

const toBoolean = (value) => value === true || value === 'true' || value === 1 || value === '1'

const createRunId = ({ now, brandId }) =>
  `rollup_${now.replace(/[^0-9]/g, '')}_${brandId ?? 'all'}`

const createFilteredRecords = ({
  records = [],
  brandId,
  dateFrom,
  dateTo
}) =>
  records.filter((record) => {
    if (brandId && record.brand_id !== brandId) {
      return false
    }

    const date = createDateBucket(record.timestamp ?? '')
    if (!date) {
      return false
    }

    if (dateFrom && date < dateFrom) {
      return false
    }

    if (dateTo && date > dateTo) {
      return false
    }

    return true
  })

const createRollupRunTimestamps = ({ runHistory = [] }) => {
  const byFinishedAt = [...runHistory]
    .filter((item) => typeof item.finishedAt === 'string')
    .sort((left, right) => right.finishedAt.localeCompare(left.finishedAt))

  return {
    lastFailureAt: byFinishedAt.find((item) => item.status === 'failed')?.finishedAt ?? null,
    lastSuccessAt: byFinishedAt.find((item) => item.status === 'success')?.finishedAt ?? null
  }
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
  runHistory = [],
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
  const { lastFailureAt, lastSuccessAt } = createRollupRunTimestamps({
    runHistory
  })

  return {
    collection,
    lagDays,
    lastFailureAt,
    lastSuccessAt,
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

export const createRollupHistory = ({
  brandId,
  limit = 10,
  runHistory = []
}) => {
  const items = [...runHistory]
    .filter((item) => !brandId || item.brandId === brandId)
    .sort((left, right) => {
      const leftKey = left.finishedAt ?? left.startedAt ?? ''
      const rightKey = right.finishedAt ?? right.startedAt ?? ''
      return rightKey.localeCompare(leftKey)
    })
    .slice(0, limit)

  return {
    items,
    limit,
    total: [...runHistory].filter((item) => !brandId || item.brandId === brandId).length
  }
}

export const createRollupExecutionResult = ({
  brandId,
  collection = 'events_raw',
  dateFrom,
  dateTo,
  forceRebuild = false,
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
    run: {
      brandId: brandId ?? null,
      collection,
      dateFrom: dateFrom ?? null,
      dateTo: dateTo ?? null,
      forceRebuild: Boolean(forceRebuild),
      runId: createRunId({
        now,
        brandId
      }),
      startedAt: now,
      status: 'success'
    },
    rollupCount: snapshots.length,
    snapshots
  }
}

export const createDefaultBrandMetricsRollupRepository = ({
  eventDocuments = DEFAULT_RAW_EVENTS,
  seedRunHistory = []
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
      runHistory: seedRunHistory,
      records: eventDocuments
    }),
  listRollupHistory: ({ brandId, limit }) =>
    createRollupHistory({
      brandId,
      limit,
      runHistory: seedRunHistory
    }),
  runDailyRollups: ({
    now,
    dateFrom,
    dateTo,
    brandId,
    collection = 'events_raw',
    forceRebuild = false
  }) => {
    const records = createFilteredRecords({
      brandId,
      dateFrom,
      dateTo,
      records: eventDocuments
    })
    const execution = createRollupExecutionResult({
      brandId,
      collection,
      dateFrom,
      dateTo,
      forceRebuild: toBoolean(forceRebuild),
      now,
      records
    })
    seedRunHistory.push({
      ...execution.run,
      finishedAt: now,
      rollupCount: execution.rollupCount,
      totalEvents: execution.platformSnapshot.totalEvents
    })

    return {
      ...execution,
      run: {
        ...execution.run,
        finishedAt: now
      }
    }
  }
})
