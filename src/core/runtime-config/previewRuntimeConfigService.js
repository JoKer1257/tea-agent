export const createPreviewRuntimeConfigQuery = ({ brandId, draftVersion }) => ({
  path: '/admin/preview/runtime-config',
  query: {
    brandId,
    draftVersion: String(draftVersion)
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
