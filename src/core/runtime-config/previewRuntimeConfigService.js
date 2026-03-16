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

export const createRuntimeConfigVersionsQuery = ({ brandId }) => ({
  path: '/admin/runtime-config/versions',
  query: {
    brandId
  }
})

export const createRuntimeConfigSaveDraftPayload = ({
  brandId,
  runtimeConfig,
  templateId,
  version
}) => ({
  path: '/admin/runtime-config/draft',
  payload: {
    brand_id: brandId,
    runtimeConfig,
    templateId,
    version
  }
})

export const createRuntimeConfigPublishPayload = ({ brandId, version }) => ({
  path: '/admin/runtime-config/publish',
  payload: {
    brand_id: brandId,
    version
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

export const normalizeRuntimeConfigVersionsEnvelope = ({ brandId, envelope = {} }) => {
  if (!envelope.success) {
    throw envelope.error ?? {
      code: 'runtime_versions_fetch_failed',
      message: '版本列表请求失败'
    }
  }

  return {
    brandId,
    requestId: envelope.requestId,
    versions: envelope.data
  }
}

export const createRuntimeConfigVersionsClient =
  ({ requestRuntimeConfigVersions }) =>
  async ({ brandId }) => {
    const envelope = await requestRuntimeConfigVersions({
      params: {
        brandId
      },
      routeId: 'runtime-config.versions'
    })

    return normalizeRuntimeConfigVersionsEnvelope({
      brandId,
      envelope
    })
  }

const normalizeRuntimeConfigMutationEnvelope = ({
  action,
  envelope = {}
}) => {
  if (!envelope.success) {
    throw envelope.error ?? {
      code: 'runtime_config_mutation_failed',
      message: `${action} 请求失败`
    }
  }

  return {
    requestId: envelope.requestId,
    result: envelope.data
  }
}

export const createRuntimeConfigCrudClient =
  ({ requestRuntimeConfigMutation }) => ({
    publish: async ({ brandId, version }) =>
      normalizeRuntimeConfigMutationEnvelope({
        action: 'publish',
        envelope: await requestRuntimeConfigMutation({
          body: {
            brand_id: brandId,
            version
          },
          routeId: 'runtime-config.publish'
        })
      }),
    rollback: async ({ brandId, version }) =>
      normalizeRuntimeConfigMutationEnvelope({
        action: 'rollback',
        envelope: await requestRuntimeConfigMutation({
          body: {
            brand_id: brandId,
            version
          },
          routeId: 'runtime-config.rollback'
        })
      }),
    saveDraft: async ({ brandId, runtimeConfig, templateId, version }) =>
      normalizeRuntimeConfigMutationEnvelope({
        action: 'saveDraft',
        envelope: await requestRuntimeConfigMutation({
          body: {
            brand_id: brandId,
            runtimeConfig,
            templateId,
            version
          },
          routeId: 'runtime-config.save-draft'
        })
      })
  })
