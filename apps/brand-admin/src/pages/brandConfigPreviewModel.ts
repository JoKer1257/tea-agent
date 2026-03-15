interface PreviewModelInput {
  draftVersion: number
  runtimeConfig: {
    brand?: {
      name?: string
      slogan?: string
    }
    modules?: string[]
    themeVars?: Record<string, string>
  }
  templateId: string
}

export const createBrandConfigPreviewModel = ({
  draftVersion,
  runtimeConfig,
  templateId
}: PreviewModelInput) => ({
  brandName: runtimeConfig.brand?.name ?? '未命名品牌',
  draftVersion,
  moduleCountLabel: `${runtimeConfig.modules?.length ?? 0} 个模块`,
  modules: runtimeConfig.modules ?? [],
  slogan: runtimeConfig.brand?.slogan ?? '待补充品牌标语',
  templateId,
  themeTokenCount: Object.keys(runtimeConfig.themeVars ?? {}).length
})
