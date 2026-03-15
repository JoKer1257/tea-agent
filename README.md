# TEA-AGENT

当前仓库是 TEA 平台的前端原型基线，现阶段重点是稳定现有 Vue 原型，并为后续 `uni-app x + Vue Web + CloudBase` 目标栈迁移做好边界整理。

## 当前状态

- 当前主入口仍是 `Vue 3 + Vite + Vant + Pinia + Vue Router`
- 运行时只注册 `src/router/prototypeRoutes.js` 中的原型路由
- `src/router/targetRoutes.js` 收口了仓库里已存在但暂未接入主入口的目标态页面
- 已补齐当前原型中的已知死链，缺失页面统一落到占位页承接

## 当前可运行范围

当前路由主链路：

- `/`
- `/home`
- `/ai`
- `/gift`
- `/profile`
- `/tea/:id`
- `/gift/:id`
- `/tasting`
- `/collection`
- `/coupons`
- `/orders`
- `/addresses`
- `/settings`
- `/login`

## 路由边界

- `src/router/prototypeRoutes.js`
  - 当前服役页面，允许继续做稳定性修复和小范围补洞
- `src/router/targetRoutes.js`
  - 目标态页面清单，当前不注册到主入口，避免原型链路和未来链路混杂开发

## 开发命令

```bash
npm install
npm run dev
npm run build
npm run test:run
```

## 文档导航

- `docs/next-steps.md`: 当前基线后的推进顺序
- `docs/tech-stack-decision.md`: 目标技术选型定稿
- `docs/plans/2026-03-15-platform-foundation-bootstrap.md`: Phase 0 启动计划

## 近期优先级

推荐继续沿着这条路径推进：

`README/工程整理 -> 修当前路由与构建问题 -> 搭 Phase 0 骨架 -> 再进 Phase 1`
