# 2026-03-16 Events Raw Live

## 本次完成

- 新增 `eventsRepository`，统一处理事件白名单、批量上限、品牌归属和原始记录构建。
- `events.collect` / `events.collect-batch` 改成通过 repository 执行，后续可直接替换真实写入实现。
- `runtime-config-gateway` 新增 `collectEvents` 动作，支持把标准化原始事件写入 `events_raw` 集合。
- CloudBase gateway client 新增 `collectEvents()` 合同，方便后续前端埋点和服务端补写统一走同一条入口。

## 验证

- `npx vitest run services/cloud-functions/src/http/__tests__/eventsRepository.spec.js services/cloud-functions/src/http/__tests__/routeRegistry.spec.js services/cloud-functions/src/http/__tests__/cloudbaseRuntimeConfigHttpClient.spec.js services/cloud-functions/runtime-config-gateway/handler.spec.js`

## 影响范围

- `services/cloud-functions/src/http/eventsRepository.js`
- `services/cloud-functions/src/http/routeRegistry.js`
- `services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js`
- `services/cloud-functions/runtime-config-gateway/handler.js`
