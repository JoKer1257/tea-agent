import { findTemplateGrant } from './templateGrantRepository.js'

const createChecklistItem = ({ code, label, passed, detail }) => ({
  code,
  detail,
  label,
  passed
})

export const evaluateRuntimeConfigPreflight = ({
  brandId,
  runtimeConfig = {},
  templateGrantRepository,
  templateId
}) => {
  const brand = runtimeConfig.brand ?? {}
  const modules = Array.isArray(runtimeConfig.modules) ? runtimeConfig.modules : []
  const templateGrant = templateGrantRepository
    ? findTemplateGrant({
        brandId,
        templateGrantRepository,
        templateId
      })
    : null

  const items = [
    createChecklistItem({
      code: 'template-grant',
      detail:
        templateGrant?.status === 'active'
          ? `模板 ${templateId} 已授权，可继续发布。`
          : `模板 ${templateId || '未选择'} 当前未授权，发布会被拦截。`,
      label: '模板授权',
      passed: templateGrant?.status === 'active'
    }),
    createChecklistItem({
      code: 'brand-name',
      detail: brand.name ? `品牌名称：${brand.name}` : '请先完善品牌名称。',
      label: '品牌名称',
      passed: Boolean(brand.name)
    }),
    createChecklistItem({
      code: 'brand-slogan',
      detail: brand.slogan ? `品牌标语：${brand.slogan}` : '请先完善品牌标语。',
      label: '品牌标语',
      passed: Boolean(brand.slogan)
    }),
    createChecklistItem({
      code: 'ai-name',
      detail: brand.aiName ? `AI 名称：${brand.aiName}` : '请先完善 AI 名称。',
      label: 'AI 名称',
      passed: Boolean(brand.aiName)
    }),
    createChecklistItem({
      code: 'ai-welcome',
      detail: brand.aiWelcome ? '品牌欢迎语已填写。' : '请先完善 AI 欢迎语。',
      label: 'AI 欢迎语',
      passed: Boolean(brand.aiWelcome)
    }),
    createChecklistItem({
      code: 'modules',
      detail: modules.length > 0 ? `已配置 ${modules.length} 个 runtime 模块。` : '请先启用至少一个 runtime 模块。',
      label: '模块配置',
      passed: modules.length > 0
    })
  ]

  return {
    blockingCount: items.filter((item) => !item.passed).length,
    items,
    ready: items.every((item) => item.passed)
  }
}

export const assertRuntimeConfigPublishReady = ({
  brandId,
  runtimeConfig,
  templateGrantRepository,
  templateId
}) => {
  const result = evaluateRuntimeConfigPreflight({
    brandId,
    runtimeConfig,
    templateGrantRepository,
    templateId
  })

  if (result.ready) {
    return result
  }

  throw {
    code: 'runtime_config_preflight_failed',
    details: {
      items: result.items
    },
    hint: '请先完成发布前检查清单中的阻塞项后再重新发布。',
    message: '当前配置未通过发布前检查',
    status: 422
  }
}
