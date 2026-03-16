# 2026-03-16 Rollup Build Info Diagnostics

## Summary
- Added a `getBuildInfo` gateway action to diagnose whether CloudBase is actually serving the newest gateway code.
- Extended the shared CloudBase gateway client with `getBuildInfo`.
- Kept the existing `runDailyRollups` contract intact and added diagnostics around it.

## Delivered
- `services/cloud-functions/runtime-config-gateway/handler.js`
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`

## Verification
- `npx vitest run services/cloud-functions/src/http/__tests__/cloudbaseRuntimeConfigHttpClient.spec.js services/cloud-functions/runtime-config-gateway/handler.spec.js`
