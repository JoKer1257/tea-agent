export const EVENT_SCHEMA_VERSION = '2026-03-15'
export const EVENT_COLLECT_ENDPOINT = '/events/collect'
export const EVENT_COLLECT_BATCH_ENDPOINT = '/events/collect-batch'
export const IDEMPOTENCY_HEADER = 'Idempotency-Key'

export const TRACKED_EVENT_NAMES = [
  'page_view',
  'scan_entry',
  'ai_message_sent',
  'coupon_claim',
  'gift_shop_view'
] as const

export type TrackedEventName = (typeof TRACKED_EVENT_NAMES)[number]

export interface TrackedEventInput {
  brandId: string
  dedupeKey: string
  eventName: TrackedEventName
  source: string
  userId?: string
}

export const createTrackedEvent = ({
  brandId,
  dedupeKey,
  eventName,
  source,
  userId
}: TrackedEventInput) => ({
  brandId,
  dedupeKey,
  eventName,
  schemaVersion: EVENT_SCHEMA_VERSION,
  source,
  userId
})
