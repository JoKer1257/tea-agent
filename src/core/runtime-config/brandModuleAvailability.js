export const isRuntimeModuleEnabled = (runtimeModules = [], moduleId) =>
  Array.isArray(runtimeModules) && runtimeModules.includes(moduleId)

export const createBrandModuleAvailability = (runtimeModules = []) => ({
  hasAnyBusinessModule: ['ai', 'gift', 'lottery', 'quiz', 'trace'].some((moduleId) =>
    isRuntimeModuleEnabled(runtimeModules, moduleId)
  ),
  showAiAction: isRuntimeModuleEnabled(runtimeModules, 'ai'),
  showChatEntry: isRuntimeModuleEnabled(runtimeModules, 'ai'),
  showCouponCenter: isRuntimeModuleEnabled(runtimeModules, 'gift'),
  showGiftAction: isRuntimeModuleEnabled(runtimeModules, 'gift'),
  showLotteryAction: isRuntimeModuleEnabled(runtimeModules, 'lottery'),
  showQuizAction: isRuntimeModuleEnabled(runtimeModules, 'quiz'),
  showTraceInfo: isRuntimeModuleEnabled(runtimeModules, 'trace')
})
