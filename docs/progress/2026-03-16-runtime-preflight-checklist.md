# 发布前检查清单

日期：2026-03-16

## 本次完成内容

- 新增 runtime-config 发布前检查 helper
- 新增 `runtime-config.preflight` route 与 gateway `evaluatePreflight` 动作
- 品牌配置编辑页已展示发布前检查清单
- 发布动作已接入同口径 preflight 校验

## 验证

- `npx vitest run apps/brand-admin/src/pages/__tests__/BrandConfigEditorDemoPage.spec.ts`
- `npx vitest run services/cloud-functions/src/http/__tests__/routeRegistry.spec.js`
- `npx vitest run services/cloud-functions/runtime-config-gateway/handler.spec.js`
