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
  aiName,
  aiWelcome,
  brandName,
  slogan,
  templateId
}) => ({
  runtimeConfig: {
    brand: {
      aiName,
      aiWelcome,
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

export const normalizePublishedRuntimeConfigEnvelope = ({
  brandId,
  envelope = {}
}) => {
  if (!envelope.success) {
    throw envelope.error ?? {
      code: 'runtime_config_fetch_failed',
      message: '运行时配置请求失败'
    }
  }

  const runtimeConfig = envelope.data?.runtimeConfig ?? {}

  return {
    brand: {
      aiName: runtimeConfig.brand?.aiName ?? '茶小雅',
      aiWelcome: runtimeConfig.brand?.aiWelcome ?? '你好，我是您的专属品茶顾问',
      name: runtimeConfig.brand?.name ?? `${brandId} 品牌`,
      slogan: runtimeConfig.brand?.slogan ?? '请完善品牌标语'
    },
    modules: runtimeConfig.modules ?? [],
    requestId: envelope.requestId,
    sourceMode: envelope.data?.sourceMode ?? 'published',
    templateId: envelope.data?.templateId ?? runtimeConfig.templateId ?? `published-${brandId}`,
    theme: {
      accentColor: runtimeConfig.themeVars?.['--brand-accent'] ?? '#CA8A04',
      bgColor: runtimeConfig.themeVars?.['--brand-bg'] ?? '#FAFAF9',
      primaryColor: runtimeConfig.themeVars?.['--brand-primary'] ?? '#1C1917'
    }
  }
}
