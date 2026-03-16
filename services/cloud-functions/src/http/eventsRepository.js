import {
  createCollectResponse,
  validateCollectBatchSize,
  validateCollectEventName
} from './eventsCollect.js'
import {
  buildCollectBatchRecords,
  buildCollectRecord,
  validateCollectOwnership
} from './eventsCollectHandler.js'

const assertCollectOwnership = ({ body, tokenPayload }) => {
  const ownership = validateCollectOwnership({
    body,
    tokenPayload
  })

  if (!ownership.valid) {
    throw {
      code: ownership.reason,
      message: '当前身份不能为其他品牌写入事件',
      status: 403
    }
  }
}

const assertCollectEventAllowed = (eventName) => {
  const validation = validateCollectEventName(eventName)

  if (!validation.valid) {
    throw {
      code: validation.reason,
      message: `事件 ${eventName} 不在允许的采集白名单中`,
      status: 422
    }
  }
}

const assertCollectBatchWithinLimit = (events = []) => {
  const validation = validateCollectBatchSize(events)

  if (!validation.valid) {
    throw {
      code: validation.reason,
      message: '单次批量采集最多允许 20 条事件',
      status: 422
    }
  }
}

const assertTimestampPresent = (timestamp) => {
  if (!timestamp) {
    throw {
      code: 'invalid_request',
      message: '事件 timestamp 为必填参数',
      status: 400
    }
  }
}

export const createInMemoryEventsSink = () => {
  const records = []

  return {
    listRecords: () => [...records],
    writeRecords: async ({ records: nextRecords = [] }) => {
      records.push(...nextRecords)

      return {
        accepted: nextRecords.length,
        records: nextRecords
      }
    }
  }
}

export const createDefaultEventsRepository = ({ sink = createInMemoryEventsSink() } = {}) => ({
  collectEvent: async ({ body = {}, now, requestId, tokenPayload = {} }) => {
    assertCollectOwnership({
      body,
      tokenPayload
    })
    assertCollectEventAllowed(body.event)
    assertTimestampPresent(body.timestamp)

    const record = buildCollectRecord({
      body,
      now,
      requestId,
      tokenPayload
    })

    const result = await sink.writeRecords({
      records: [record],
      requestId
    })

    return createCollectResponse({
      accepted: result.accepted ?? 1,
      requestId
    })
  },
  collectBatch: async ({ body = {}, now, requestId, tokenPayload = {} }) => {
    assertCollectOwnership({
      body: {
        brand_id: body.brand_id ?? tokenPayload.brand_id
      },
      tokenPayload
    })
    assertCollectBatchWithinLimit(body.events)

    for (const eventBody of body.events ?? []) {
      assertCollectEventAllowed(eventBody.event)
      assertTimestampPresent(eventBody.timestamp)
    }

    const records = buildCollectBatchRecords({
      body,
      now,
      requestId,
      tokenPayload
    })

    const result = await sink.writeRecords({
      records,
      requestId
    })

    return createCollectResponse({
      accepted: result.accepted ?? records.length,
      requestId
    })
  }
})
