# 2026-03-16 Consumer Event Closure

## Scope

- 补齐关键业务事件：`quiz_submit`、`ai_reply`、`coupon_claim`、`lottery_draw`
- 统一消费者事件字段：`brandId/openid/userId/sessionId/page/ts/idempotencyKey`
- 增加批量上报与失败重试队列（本地 pending queue）
- 保持与 `events.collect-batch` 合同兼容

## Key Delivery

- `src/core/events/runtimeEventTracker.js`
  - 统一业务事件记录构造器和幂等键规则
  - 增加本地 pending queue（localStorage）和重试策略
  - 增加 `trackBusinessEvent` / `trackBusinessEventsBatch` / `flushPendingEvents`
- `services/cloud-functions/src/http/eventsCollect.js`
  - 扩展白名单事件：`quiz_submit`、`ai_reply`、`coupon_claim`
- `src/stores/flow.js`
  - 问卷提交接入 `quiz_submit` 事件
  - AI 成功/降级回复接入 `ai_reply` 事件
- `src/views/lottery/index.vue`
  - 抽签结果接入 `lottery_draw` 事件
- `src/views/form/index.vue`
  - 领取提交接入 `coupon_claim` 事件

## Verification

- `npx vitest run src/core/events/__tests__/runtimeEventTracker.spec.js src/stores/__tests__/flow.spec.js services/cloud-functions/src/http/__tests__/eventsCollectHttp.spec.js services/cloud-functions/src/http/__tests__/eventsRepository.spec.js`
- 结果：`4` files, `15` tests passed
