const DEFAULT_COLLECTION = 'brand_runtime_configs'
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

const createRuntimeConfigDocumentId = ({ brandId, sourceMode, version }) =>
  `${sourceMode}_${brandId}_v${version}`

const toArray = (value) => (Array.isArray(value) ? value : value ? [value] : [])

const getDocumentFromResult = (result) => result?.data?.[0] ?? result?.data ?? null

const sortVersionsDesc = (versions) => [...versions].sort((left, right) => right - left)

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
  const now = new Date().toISOString()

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
    const result = await runtimeCollection.where({}).get()
    const documents = toArray(result?.data)

    return createSuccessResponse({
      data: createBrandCatalogSummary({
        documents
      })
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

    if (
      !isTemplateGrantActive({
        brandId,
        templateGrantsByBrand,
        templateId: document.templateId
      })
    ) {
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

    if (
      !isTemplateGrantActive({
        brandId,
        templateGrantsByBrand,
        templateId: draftDocument.templateId
      })
    ) {
      return createTemplateGrantForbiddenResponse()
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
