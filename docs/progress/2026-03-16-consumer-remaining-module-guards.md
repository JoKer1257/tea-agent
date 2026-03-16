# 消费者剩余入口模块守卫

日期：2026-03-16

## 本次完成内容

- `chat` 页面接入 AI 模块守卫
- `coupons` 页面接入茶礼模块守卫
- `user` 页面会按 runtime modules 隐藏茶礼相关入口
- `brandModuleAvailability` 补充 `showChatEntry / showCouponCenter`

## 验证

- `npx vitest run src/core/runtime-config/__tests__/brandModuleAvailability.spec.js`
- `npx vitest run src/views/user/__tests__/userMenuState.spec.js`
