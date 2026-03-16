# 2026-03-16 Brand Metrics Query

## 本次完成

- 新增 `brandMetricsRepository`，把 `events_raw` 原始事件聚合成品牌 KPI 合同。
- HTTP route 新增 `analytics.brand-overview`，后台和后续看板统一走这一条指标查询入口。
- `runtime-config-gateway` 新增 `getBrandOverviewMetrics` 动作，可直接从 `events_raw` 集合读取品牌指标。
- CloudBase gateway client 新增 `getBrandOverviewMetrics()`，为品牌看板和超管汇总页预留 live-capable 查询方式。

## 验证

- `npx vitest run services/cloud-functions/src/http/__tests__/brandMetricsRepository.spec.js services/cloud-functions/src/http/__tests__/routeRegistry.spec.js services/cloud-functions/src/http/__tests__/cloudbaseRuntimeConfigHttpClient.spec.js services/cloud-functions/runtime-config-gateway/handler.spec.js`

## 影响范围

- `services/cloud-functions/src/http/brandMetricsRepository.js`
- `services/cloud-functions/src/http/routeRegistry.js`
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`
- `services/cloud-functions/runtime-config-gateway/handler.js`
