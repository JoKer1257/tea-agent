import { describe, expect, it } from 'vitest'

import {
  createBrandModuleAvailability,
  isRuntimeModuleEnabled
} from '../brandModuleAvailability.js'

describe('brand module availability', () => {
  it('checks whether a specific runtime module is enabled', () => {
    expect(isRuntimeModuleEnabled(['hero', 'ai', 'trace'], 'ai')).toBe(true)
    expect(isRuntimeModuleEnabled(['hero', 'ai', 'trace'], 'lottery')).toBe(false)
    expect(isRuntimeModuleEnabled([], 'gift')).toBe(false)
  })

  it('derives action visibility and fallback flags from runtime modules', () => {
    expect(
      createBrandModuleAvailability(['hero', 'product-grid', 'trace'])
    ).toEqual({
      hasAnyBusinessModule: true,
      showAiAction: false,
      showChatEntry: false,
      showCouponCenter: false,
      showGiftAction: false,
      showLotteryAction: false,
      showQuizAction: false,
      showTraceInfo: true
    })
  })

  it('exposes gift and lottery actions when the corresponding modules are enabled', () => {
    expect(
      createBrandModuleAvailability(['hero', 'product-grid', 'gift', 'lottery'])
    ).toEqual({
      hasAnyBusinessModule: true,
      showAiAction: false,
      showChatEntry: false,
      showCouponCenter: true,
      showGiftAction: true,
      showLotteryAction: true,
      showQuizAction: false,
      showTraceInfo: false
    })
  })

  it('exposes quiz action when the quiz module is enabled', () => {
    expect(
      createBrandModuleAvailability(['quiz'])
    ).toEqual({
      hasAnyBusinessModule: true,
      showAiAction: false,
      showChatEntry: false,
      showCouponCenter: false,
      showGiftAction: false,
      showLotteryAction: false,
      showQuizAction: true,
      showTraceInfo: false
    })
  })

  it('exposes chat entry when the ai module is enabled', () => {
    expect(
      createBrandModuleAvailability(['hero', 'ai'])
    ).toEqual({
      hasAnyBusinessModule: true,
      showAiAction: true,
      showChatEntry: true,
      showCouponCenter: false,
      showGiftAction: false,
      showLotteryAction: false,
      showQuizAction: false,
      showTraceInfo: false
    })
  })
})
