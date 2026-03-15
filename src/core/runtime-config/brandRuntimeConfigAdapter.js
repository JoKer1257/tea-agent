import { createThemeVars } from './runtimeConfigLoader.js'

export const createPreviewRuntimeConfigRequest = ({ brandId, draftVersion }) => ({
  path: '/admin/preview/runtime-config',
  query: {
    brandId,
    draftVersion: String(draftVersion)
  }
})

export const extractRuntimeModules = ({ modules = [] }) =>
  modules.filter((module) => module.enabled).map((module) => module.id)

export const adaptRuntimeConfigToBrandState = ({ brand = {}, modules = [], theme = {} }) => ({
  brand: {
    aiName: brand.aiName,
    aiWelcome: brand.aiWelcome,
    heroImage: brand.heroImage,
    name: brand.name,
    slogan: brand.slogan
  },
  modules: extractRuntimeModules({ modules }),
  themeVars: createThemeVars(theme)
})
