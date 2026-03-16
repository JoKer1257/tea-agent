# 2026-03-16 Brand Dashboard KPIs

## 本次完成

- 新增 `BrandDashboardDemoPage`，先用 KPI 卡片承接品牌看板第一版演示。
- 新增 `brandDashboardFlow`，支持优先走 live-capable 请求，失败时回退到本地 demo 指标。
- 后台首页新增 “品牌看板骨架” 入口，品牌后台演示入口从 4 个扩到 5 个。
- 路由层新增 `/admin/brand/dashboard`，为后续图表化看板和品牌下钻预留稳定地址。

## 验证

- `npx vitest run apps/brand-admin/src/pages/__tests__/brandDashboardFlow.spec.ts apps/brand-admin/src/pages/__tests__/BrandDashboardDemoPage.spec.ts apps/brand-admin/src/pages/__tests__/BrandAdminDemoHomePage.spec.ts apps/brand-admin/src/pages/__tests__/adminDemoSummary.spec.ts apps/brand-admin/src/router/__tests__/adminRoutes.spec.ts`

## 影响范围

- `apps/brand-admin/src/pages/BrandDashboardDemoPage.vue`
- `apps/brand-admin/src/pages/brandDashboardFlow.ts`
- `apps/brand-admin/src/pages/adminDemoSummary.ts`
- `apps/brand-admin/src/router/adminRoutes.ts`
