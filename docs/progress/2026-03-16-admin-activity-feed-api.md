# 后台活动流 API 化

日期：2026-03-16

## 本次完成内容

- 新增 `admin-activity.list` 后端 route
- 新增 CloudBase gateway `listAdminActivities` 动作
- 品牌后台活动流支持优先走 live/gateway 数据源

## 验证

- `npx vitest run apps/brand-admin/src/pages/__tests__/adminActivityFlow.spec.ts`
- `npx vitest run services/cloud-functions/src/http/__tests__/routeRegistry.spec.js`
- `npx vitest run services/cloud-functions/runtime-config-gateway/handler.spec.js`
