# 2026-03-16 Super Platform Dashboard

## 本次完成

- super-admin 新增平台汇总看板第一页，先承接活跃品牌、平台 PV/UV、总事件量和头部品牌活跃度。
- 新增 `superPlatformDashboardFlow`，优先消费 live-capable 平台总览 contract，没有 live client 时回退到稳定 demo 数据。
- `superRoutes` 新增 `/super/platform`，同时让 `/super` 直接进入平台汇总页。

## 验证

- `npx vitest run apps/super-admin/src/pages/__tests__/superPlatformDashboardFlow.spec.ts apps/super-admin/src/pages/__tests__/SuperPlatformDashboardPage.spec.ts apps/super-admin/src/router/__tests__/superRoutes.spec.ts`

## 影响范围

- `apps/super-admin/src/pages/SuperPlatformDashboardPage.vue`
- `apps/super-admin/src/pages/superPlatformDashboardFlow.ts`
- `apps/super-admin/src/router/superRoutes.ts`
