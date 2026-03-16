# 2026-03-16 Rollup Scheduler Hardening

## Scope

- 扩展 `analytics.rollup-run`，支持 `dateFrom / dateTo / brandId / forceRebuild`
- 扩展 `analytics.rollup-status`，新增 `lastSuccessAt / lastFailureAt`
- 新增 `analytics.rollup-history`，用于读取最近聚合执行记录
- 同步 CloudBase gateway 动作与 client 合同

## Key Delivery

- `services/cloud-functions/src/http/brandMetricsRollupRepository.js`
  - 新增按品牌和日期范围过滤
  - 新增执行历史记录和 `listRollupHistory`
  - `runDailyRollups` 返回执行元数据并写入内存历史
- `services/cloud-functions/src/http/routeRegistry.js`
  - 新增 `analytics.rollup-history` 路由
  - `analytics.rollup-status` 与 `analytics.rollup-run` 支持扩展参数
- `services/cloud-functions/src/http/index.js`
  - 新增 `analytics.rollup-history` route id
  - 新增/扩展请求构造器
- `services/cloud-functions/runtime-config-gateway/handler.js`
  - 新增 `getRollupHistory` 动作
  - `runDailyRollups` 支持执行范围参数并写入 `rollupRunCollection`
  - `getRollupSchedulerStatus` 读取运行历史并返回最后成功/失败时间
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`
  - 新增 `getRollupHistory`
  - 扩展 `getRollupSchedulerStatus` / `runDailyRollups` 请求参数

## Verification

- `npx vitest run services/cloud-functions/src/http/__tests__/brandMetricsRollupRepository.spec.js services/cloud-functions/src/http/__tests__/routeRegistry.spec.js services/cloud-functions/src/http/__tests__/httpSkeleton.spec.js services/cloud-functions/src/http/__tests__/httpIndexEntry.spec.js services/cloud-functions/src/http/__tests__/cloudbaseRuntimeConfigHttpClient.spec.js services/cloud-functions/runtime-config-gateway/handler.spec.js`
- 结果：`6` files, `85` tests passed
