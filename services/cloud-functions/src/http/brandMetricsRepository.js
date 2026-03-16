export const DEFAULT_RAW_EVENTS = [
  {
    brand_id: 'brand_001',
    event: 'page_view',
    timestamp: '2026-03-16T09:00:00Z',
    user_id: 'usr_1'
  },
  {
    brand_id: 'brand_001',
    event: 'page_view',
    timestamp: '2026-03-16T09:02:00Z',
    user_id: 'usr_2'
  },
  {
    brand_id: 'brand_001',
    event: 'scan',
    timestamp: '2026-03-16T09:03:00Z',
    user_id: 'usr_2'
  },
  {
    brand_id: 'brand_001',
    event: 'ai_chat',
    timestamp: '2026-03-16T09:05:00Z',
    user_id: 'usr_1'
  },
  {
    brand_id: 'brand_001',
    event: 'quiz_complete',
    timestamp: '2026-03-16T09:08:00Z',
    user_id: 'usr_1'
  },
  {
    brand_id: 'brand_001',
    event: 'phone_bind',
    timestamp: '2026-03-16T09:12:00Z',
    user_id: 'usr_2'
  },
  {
    brand_id: 'brand_002',
    event: 'page_view',
    timestamp: '2026-03-16T10:00:00Z',
    user_id: 'usr_9'
  }
]

const countByEvent = (records, eventName) =>
  records.filter((record) => record.event === eventName).length

export const createBrandOverviewMetrics = ({ brandId, records = [] }) => {
  const scopedRecords = records.filter((record) => record.brand_id === brandId)
  const userIds = new Set(scopedRecords.map((record) => record.user_id).filter(Boolean))

  return {
    brandId,
    metrics: {
      aiChatCount: countByEvent(scopedRecords, 'ai_chat'),
      couponUseCount: countByEvent(scopedRecords, 'coupon_use'),
      lotteryDrawCount: countByEvent(scopedRecords, 'lottery_draw'),
      phoneBindCount: countByEvent(scopedRecords, 'phone_bind'),
      pv: countByEvent(scopedRecords, 'page_view'),
      quizCompleteCount: countByEvent(scopedRecords, 'quiz_complete'),
      scanCount: countByEvent(scopedRecords, 'scan'),
      uv: userIds.size
    },
    totalEvents: scopedRecords.length
  }
}

export const createDefaultBrandMetricsRepository = ({ eventDocuments = DEFAULT_RAW_EVENTS } = {}) => ({
  getBrandOverview: ({ brandId }) =>
    createBrandOverviewMetrics({
      brandId,
      records: eventDocuments
    })
})
