export const isRuntimeModuleEnabled = (runtimeModules = [], moduleId) =>
  Array.isArray(runtimeModules) && runtimeModules.includes(moduleId)

export const createBrandModuleAvailability = (runtimeModules = []) => ({
  hasAnyBusinessModule: ['ai', 'gift', 'lottery', 'trace'].some((moduleId) =>
    isRuntimeModuleEnabled(runtimeModules, moduleId)
  ),
  showAiAction: isRuntimeModuleEnabled(runtimeModules, 'ai'),
  showGiftAction: isRuntimeModuleEnabled(runtimeModules, 'gift'),
  showLotteryAction: isRuntimeModuleEnabled(runtimeModules, 'lottery'),
  showTraceInfo: isRuntimeModuleEnabled(runtimeModules, 'trace')
})
