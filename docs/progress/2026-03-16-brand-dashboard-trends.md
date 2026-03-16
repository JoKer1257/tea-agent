# 2026-03-16 Brand Dashboard Trends

## 本次完成

- `brandDashboardFlow` 新增趋势数据和摘要卡片构建逻辑，优先消费 live-capable timeseries contract，没有时回退到稳定 demo 数据。
- `BrandDashboardDemoPage` 从单纯 KPI 卡片升级成“指标卡 + 趋势柱状块 + 摘要说明”的第一版图表化看板。
- 图表层不依赖第三方图库，先用轻量 CSS 柱状块完成 Phase 1 演示，后续接真实图表库时不需要重写 flow contract。

## 验证

- `npx vitest run apps/brand-admin/src/pages/__tests__/brandDashboardFlow.spec.ts apps/brand-admin/src/pages/__tests__/BrandDashboardDemoPage.spec.ts`

## 影响范围

- `apps/brand-admin/src/pages/brandDashboardFlow.ts`
- `apps/brand-admin/src/pages/BrandDashboardDemoPage.vue`
- `apps/brand-admin/src/pages/__tests__/brandDashboardFlow.spec.ts`
- `apps/brand-admin/src/pages/__tests__/BrandDashboardDemoPage.spec.ts`
