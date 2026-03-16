# 2026-03-16 Dashboard Analytics Polish

## Scope

- 品牌看板增加时间维度切换（`day / 7d / 30d`）
- 品牌看板 flow 接入 `overview / timeseries / brand-daily-rollups / rollup-history` 合同
- 平台看板补齐聚合调度状态展示与品牌横向对比入口
- 新增 `super` 品牌横向对比页 `/super/platform/brands`

## Key Delivery

- `apps/brand-admin/src/pages/brandDashboardFlow.ts`
  - 新增维度配置与维度选项
  - 新增 rollup / history 请求处理器（优先 live gateway，失败回退 route/fallback）
  - `loadBrandDashboard` 并发消费 overview/timeseries/rollups/history
  - 新增 `rollupStatus`、`hasData` 等页面态字段
- `apps/brand-admin/src/pages/BrandDashboardDemoPage.vue`
  - 新增维度切换按钮
  - 新增加载中、空态、异常态
  - 新增聚合执行状态卡片
- `apps/super-admin/src/pages/superPlatformDashboardFlow.ts`
  - 新增调度摘要构造器与品牌横向对比行构造器
  - 新增 `loadSuperPlatformBrandComparison`
  - `loadSuperPlatformDashboard` 接入 rollup status/history 合同
- `apps/super-admin/src/pages/SuperPlatformDashboardPage.vue`
  - 新增聚合调度状态展示
  - 新增 `品牌横向对比页` 导航入口
- `apps/super-admin/src/pages/SuperPlatformBrandsComparisonPage.vue`
  - 新增品牌横向对比页面
- `apps/super-admin/src/router/superRoutes.ts`
  - 新增路由 `/super/platform/brands`

## Verification

- `npx vitest run apps/brand-admin/src/pages/__tests__/brandDashboardFlow.spec.ts apps/brand-admin/src/pages/__tests__/BrandDashboardDemoPage.spec.ts apps/super-admin/src/pages/__tests__/superPlatformDashboardFlow.spec.ts apps/super-admin/src/pages/__tests__/SuperPlatformDashboardPage.spec.ts apps/super-admin/src/pages/__tests__/SuperPlatformBrandsComparisonPage.spec.ts apps/super-admin/src/router/__tests__/superRoutes.spec.ts`
- 结果：`6` files, `12` tests passed
