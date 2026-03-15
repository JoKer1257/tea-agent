export const createPreviewRuntimeConfigQuery = ({
  brandId,
  draftVersion,
  sourceMode
}) => ({
  path: '/admin/preview/runtime-config',
  query: {
    brandId,
    draftVersion: String(draftVersion),
    ...(sourceMode ? { sourceMode } : {})
  }
})

export const buildMockPreviewRuntimeConfig = ({
  brandName,
  slogan,
  templateId
}) => ({
  runtimeConfig: {
    brand: {
      name: brandName,
      slogan
    },
    modules: ['hero', 'product-grid', 'coupon-strip'],
    themeVars: {
      '--brand-accent': '#2f6b3f',
      '--brand-bg': '#f7f1e8'
    }
  },
  templateId
})

export const createPreviewRuntimeConfigServiceResponse = ({
  draftVersion,
  runtimeConfig,
  templateId
}) => ({
  draftVersion,
  runtimeConfig,
  templateId
})

const createPreviewRuntimeRequestDetails = ({
  brandId,
  draftVersion,
  envelope = {}
}) => ({
  draftVersion: String(draftVersion),
  latencyMs: envelope.meta?.telemetry?.durationMs ?? 0,
  path: '/admin/preview/runtime-config',
  query: {
    brandId,
    draftVersion: String(draftVersion)
  },
  requestId: envelope.requestId,
  source: envelope.routeId ?? 'runtime-config.get'
})

export const normalizePreviewRuntimeConfigEnvelope = ({
  brandId,
  draftVersion,
  envelope = {}
}) => {
  if (!envelope.success) {
    throw envelope.error ?? {
      code: 'preview_fetch_failed',
      message: '预览配置请求失败'
    }
  }

  return {
    request: createPreviewRuntimeRequestDetails({
      brandId,
      draftVersion,
      envelope
    }),
    serviceResponse: envelope.data
  }
}

export const createPreviewRuntimeConfigClient =
  ({ requestPreviewRuntimeConfig }) =>
  async ({ brandId, draftVersion, sourceMode, tokenPayload }) => {
    const envelope = await requestPreviewRuntimeConfig({
      params: { brandId },
      query: {
        preview: true,
        ...(sourceMode ? { sourceMode } : {}),
        version: draftVersion
      },
      routeId: 'runtime-config.get',
      tokenPayload
    })

    return normalizePreviewRuntimeConfigEnvelope({
      brandId,
      draftVersion,
      envelope
    })
  }
