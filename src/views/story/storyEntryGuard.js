import { createBrandModuleAvailability } from '../../core/runtime-config/brandModuleAvailability'

export const createStoryQuizEntryState = (runtimeModules = []) => {
  const moduleAvailability = createBrandModuleAvailability(runtimeModules)
  const blocked = runtimeModules.length > 0 && !moduleAvailability.showQuizAction

  return {
    blocked,
    buttonLabel: blocked ? '问卷模块暂未开放' : 'AI 寻茶',
    helperText: blocked ? '当前品牌尚未开放问卷模块，可先返回品牌首页体验其他已开放内容。' : ''
  }
}
