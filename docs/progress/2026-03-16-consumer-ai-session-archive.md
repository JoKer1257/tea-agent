# 2026-03-16 Consumer AI Session Archive

## 本次完成

- 新增 `flowSessionArchive`，统一处理 AI 问卷结果归档、读取和本地存储。
- `flow` store 的 `submitQuizToAi()` 现在会在成功和 fallback 两种情况下都归档本次结果，不再只保留内存态。
- 结果页新增“本次 AI 纪要已归档”提示，展示最近提交时间和累计归档次数，为后续历史页打底。

## 验证

- `npx vitest run src/stores/__tests__/flowSessionArchive.spec.js src/stores/__tests__/flow.spec.js`

## 影响范围

- `src/stores/flowSessionArchive.js`
- `src/stores/flow.js`
- `src/views/result/index.vue`
- `src/stores/__tests__/flowSessionArchive.spec.js`
- `src/stores/__tests__/flow.spec.js`
