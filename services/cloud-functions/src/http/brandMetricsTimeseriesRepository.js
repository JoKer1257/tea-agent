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

const createBucketKey = ({ granularity, timestamp }) => {
  const date = new Date(timestamp)

  if (Number.isNaN(date.getTime())) {
    return null
  }

  if (granularity === 'day') {
    return timestamp.slice(0, 10)
  }

  return `${timestamp.slice(0, 13)}:00:00Z`
}

const createBucketLabel = ({ bucket, granularity }) => {
  if (granularity === 'day') {
    return bucket
  }

  return bucket.slice(11, 16)
}

export const createBrandTimeseriesMetrics = ({
  brandId,
  granularity = 'hour',
  limit = 6,
  records = []
}) => {
  const scopedRecords = records.filter(
    (record) => record.brand_id === brandId && typeof record.timestamp === 'string'
  )
  const buckets = scopedRecords.reduce((accumulator, record) => {
    const bucket = createBucketKey({
      granularity,
      timestamp: record.timestamp
    })

    if (!bucket) {
      return accumulator
    }

    const bucketRecords = accumulator.get(bucket) ?? []
    bucketRecords.push(record)
    accumulator.set(bucket, bucketRecords)
    return accumulator
  }, new Map())

  const series = [...buckets.entries()]
    .sort(([leftBucket], [rightBucket]) => leftBucket.localeCompare(rightBucket))
    .slice(-limit)
    .map(([bucket, bucketRecords]) => {
      const metrics = bucketRecords.reduce((accumulator, record) => {
        const fieldName = EVENT_FIELD_MAP[record.event]

        if (fieldName) {
          accumulator[fieldName] += 1
        }

        return accumulator
      }, createEmptyMetrics())

      metrics.uv = new Set(bucketRecords.map((record) => record.user_id).filter(Boolean)).size

      return {
        bucket,
        label: createBucketLabel({
          bucket,
          granularity
        }),
        metrics,
        totalEvents: bucketRecords.length
      }
    })

  return {
    brandId,
    granularity,
    limit,
    series
  }
}

export const createDefaultBrandMetricsTimeseriesRepository = ({
  eventDocuments = DEFAULT_RAW_EVENTS
} = {}) => ({
  getBrandTimeseries: ({ brandId, granularity, limit }) =>
    createBrandTimeseriesMetrics({
      brandId,
      granularity,
      limit,
      records: eventDocuments
    })
})
