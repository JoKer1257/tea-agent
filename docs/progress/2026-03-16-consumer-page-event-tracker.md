# 2026-03-16 Consumer Page Event Tracker

## 本次完成

- 新增 `runtimeEventTracker`，统一消费者端页面级埋点的 env 解析、client id、事件构建和 live/fallback 请求逻辑。
- 品牌首页、AI 页、问卷页已经接上统一 `page_view` 事件，不再各自拼埋点请求。
- 埋点默认优先走 CloudBase gateway `collectEvents`，没有 live client 时回退到本地 `events.collect-batch` route。

## 验证

- `npx vitest run src/core/events/__tests__/runtimeEventTracker.spec.js`

## 影响范围

- `src/core/events/runtimeEventTracker.js`
- `src/core/events/__tests__/runtimeEventTracker.spec.js`
- `src/views/brand/index.vue`
- `src/views/ai/index.vue`
- `src/views/quiz/index.vue`
