# 2026-03-16 Brand Timeseries Contract

## 本次完成

- 新增 `brandMetricsTimeseriesRepository`，把原始事件按小时/天聚合成稳定的 timeseries contract。
- HTTP route 新增 `analytics.brand-timeseries`，后续品牌看板图表和平台趋势块都可以直接复用。
- CloudBase gateway client 新增 `getBrandTimeseriesMetrics()`，前端可以优先走 live-capable 聚合请求。
- `runtime-config-gateway` 新增 `getBrandTimeseriesMetrics` 动作，为后续小时/日聚合任务留出真实后端入口。

## 验证

- `npx vitest run services/cloud-functions/src/http/__tests__/brandMetricsRepository.spec.js services/cloud-functions/src/http/__tests__/brandMetricsTimeseriesRepository.spec.js services/cloud-functions/src/http/__tests__/routeRegistry.spec.js services/cloud-functions/src/http/__tests__/cloudbaseRuntimeConfigHttpClient.spec.js services/cloud-functions/src/http/__tests__/httpSkeleton.spec.js`

## 影响范围

- `services/cloud-functions/src/http/brandMetricsRepository.js`
- `services/cloud-functions/src/http/brandMetricsTimeseriesRepository.js`
- `services/cloud-functions/src/http/routeRegistry.js`
- `services/cloud-functions/src/http/index.js`
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`
- `services/cloud-functions/runtime-config-gateway/handler.js`
