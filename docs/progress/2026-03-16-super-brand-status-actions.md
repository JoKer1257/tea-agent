# 2026-03-16 Super Brand Status Actions

## Summary
- Added `brands.update-status` across repository, route registry, HTTP request builders, and CloudBase gateway client.
- Extended the super-admin brand drilldown page with activate/suspend actions.
- Kept the brand status flow on the same shared contract used by local and live-capable admin pages.

## Delivered
- `services/cloud-functions/src/http/brandCatalogRepository.js`
- `services/cloud-functions/src/http/routeRegistry.js`
- `services/cloud-functions/src/http/index.js`
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`
- `services/cloud-functions/runtime-config-gateway/handler.js`
- `apps/brand-admin/src/pages/brandCatalogFlow.ts`
- `apps/super-admin/src/pages/SuperBrandDrilldownPage.vue`

## Verification
- `npx vitest run apps/brand-admin/src/pages/__tests__/brandCatalogFlow.spec.ts apps/super-admin/src/pages/__tests__/SuperBrandDrilldownPage.spec.ts services/cloud-functions/src/http/__tests__/routeRegistry.spec.js services/cloud-functions/src/http/__tests__/httpIndexEntry.spec.js`
