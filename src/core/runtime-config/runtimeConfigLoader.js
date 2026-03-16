const DEFAULT_THEME = {
  accentColor: '#CA8A04',
  bgColor: '#FAFAF9',
  primaryColor: '#1C1917'
}

const normalizeThemeFromRuntimeConfig = (themeVars = {}) => ({
  accentColor: themeVars['--brand-accent'] ?? themeVars['--theme-accent'] ?? DEFAULT_THEME.accentColor,
  bgColor: themeVars['--brand-bg'] ?? themeVars['--theme-bg'] ?? DEFAULT_THEME.bgColor,
  primaryColor:
    themeVars['--brand-primary'] ?? themeVars['--theme-primary'] ?? DEFAULT_THEME.primaryColor
})

export const createRuntimeConfigRequest = ({ brandId, preview = false, version }) => {
  const query = {}

  if (preview) {
    query.preview = 'true'
  }

  if (version !== undefined) {
    query.version = String(version)
  }

  return {
    path: `/runtime/brands/${brandId}/config`,
    query
  }
}

export const normalizeRuntimeConfigEnvelope = ({
  brandId,
  modules = [],
  templateId,
  theme = {},
  version
}) => ({
  brandId,
  modules,
  templateId,
  theme: {
    ...DEFAULT_THEME,
    ...theme
  },
  version
})

export const normalizePublishedRuntimeConfigEnvelope = ({
  brandId,
  envelope = {},
  version
}) => {
  if (!envelope.success) {
    throw envelope.error ?? {
      code: 'runtime_config_fetch_failed',
      message: '运行时配置请求失败'
    }
  }

  const payload = envelope.data ?? {}
  const runtimeConfig = payload.runtimeConfig ?? {}
  const resolvedVersion = payload.draftVersion ?? version

  return {
    brand: {
      aiName: runtimeConfig.brand?.aiName ?? '茶小雅',
      aiWelcome: runtimeConfig.brand?.aiWelcome ?? '你好，我是您的专属品茶顾问',
      name: runtimeConfig.brand?.name ?? `${brandId} 品牌`,
      slogan: runtimeConfig.brand?.slogan ?? '请完善品牌标语'
    },
    brandId,
    modules: runtimeConfig.modules ?? [],
    request: {
      brandId,
      path: `/runtime/brands/${brandId}/config`,
      requestId: envelope.requestId,
      source: envelope.routeId ?? 'runtime-config.get',
      version: String(resolvedVersion)
    },
    sourceMode: payload.sourceMode ?? 'published',
    templateId: payload.templateId,
    theme: normalizeThemeFromRuntimeConfig(runtimeConfig.themeVars),
    version: resolvedVersion
  }
}

export const createPublishedRuntimeConfigClient =
  ({
    requestRuntimeConfig,
    requestRuntimeConfigVersions
  }) =>
  async ({ brandId }) => {
    const versionsEnvelope = await requestRuntimeConfigVersions({
      params: {
        brandId
      },
      routeId: 'runtime-config.versions'
    })

    if (!versionsEnvelope.success) {
      throw versionsEnvelope.error ?? {
        code: 'runtime_versions_fetch_failed',
        message: '运行时配置版本请求失败'
      }
    }

    const publishedVersion = versionsEnvelope.data?.latestPublishedVersion

    if (publishedVersion == null) {
      throw {
        code: 'runtime_config_not_found',
        message: '未找到已发布的运行时配置'
      }
    }

    const envelope = await requestRuntimeConfig({
      ...createRuntimeConfigRequest({
        brandId,
        sourceMode: 'published',
        version: publishedVersion
      }),
      routeId: 'runtime-config.get'
    })

    return normalizePublishedRuntimeConfigEnvelope({
      brandId,
      envelope,
      version: publishedVersion
    })
  }

export const createThemeVars = ({ accentColor, bgColor, primaryColor }) => ({
  '--theme-accent': accentColor,
  '--theme-bg': bgColor,
  '--theme-primary': primaryColor,
  '--theme-text-main': '#0C0A09',
  '--theme-text-sub': '#78716C'
})
