const DEFAULT_THEME = {
  accentColor: '#CA8A04',
  bgColor: '#FAFAF9',
  primaryColor: '#1C1917'
}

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

export const createThemeVars = ({ accentColor, bgColor, primaryColor }) => ({
  '--theme-accent': accentColor,
  '--theme-bg': bgColor,
  '--theme-primary': primaryColor,
  '--theme-text-main': '#0C0A09',
  '--theme-text-sub': '#78716C'
})
