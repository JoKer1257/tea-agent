const cloudbase = require('@cloudbase/node-sdk')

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

const createErrorResponse = ({ code, message, status = 400 }) => ({
  error: {
    code,
    message
  },
  status,
  success: false
})

const createNotFoundResponse = ({ documentId }) =>
  createErrorResponse({
    code: 'runtime_config_not_found',
    message: `未找到运行时配置文档 ${documentId}`,
    status: 404
  })

const createSuccessResponse = ({ document }) => ({
  data: {
    document
  },
  success: true
})

exports.main = async (event = {}) => {
  const body = parseBody(event)
  const collection = body.collection ?? 'brand_runtime_configs'
  const documentId = body.documentId

  if (!documentId) {
    return createErrorResponse({
      code: 'invalid_request',
      message: 'documentId 为必填参数'
    })
  }

  const app = cloudbase.init({
    env: process.env.TCB_ENV || process.env.SCF_NAMESPACE
  })
  const db = app.database()
  const result = await db.collection(collection).doc(documentId).get()
  const document = result?.data?.[0] ?? result?.data ?? null

  if (!document) {
    return createNotFoundResponse({
      documentId
    })
  }

  return createSuccessResponse({
    document
  })
}
