# 2026-03-16 Rollup Execution Contract

## Summary
- Added a dedicated `analytics.rollup-run` contract for manually executing daily rollups from raw events.
- Extended the local CloudBase gateway client and runtime-config gateway handler with `runDailyRollups`.
- Added platform snapshot persistence alongside per-brand daily rollup snapshots.

## Delivered
- `services/cloud-functions/src/http/brandMetricsRollupRepository.js`
- `services/cloud-functions/src/http/routeRegistry.js`
- `services/cloud-functions/src/http/index.js`
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`
- `services/cloud-functions/runtime-config-gateway/handler.js`

## Verification
- `npx vitest run services/cloud-functions/src/http/__tests__/brandMetricsRollupRepository.spec.js services/cloud-functions/src/http/__tests__/httpSkeleton.spec.js services/cloud-functions/src/http/__tests__/routeRegistry.spec.js services/cloud-functions/src/http/__tests__/cloudbaseRuntimeConfigHttpClient.spec.js services/cloud-functions/runtime-config-gateway/handler.spec.js`
