# Next Steps

## Current Baseline

当前仓库已经完成第一波基线稳定工作：

- 建立了最小 `Vitest` 验证入口
- 修复了 `App.vue` 的样式导入顺序警告
- 为原型中已知死链补齐了统一占位页
- 将当前服役的原型路由与未来目标态路由分离

当前主入口仅挂载 `prototypeRoutes`，`targetRoutes` 仅作为后续 Phase 0/1 的实现清单存在，不参与运行时注册。

## P0

- 保持当前 Vue 原型稳定，不再向 `prototypeRoutes` 增加新的正式业务页
- 以 `targetRoutes` 为依据梳理目标态页面接入顺序
- 为关键页面补更细粒度的导航和交互 smoke test
- 明确 `uni-app x + Vue Web + CloudBase` 的 monorepo 迁移切分点

## P1

- 搭建 `apps / services / packages` 目标目录骨架
- 抽离共享 contracts、鉴权上下文和 runtime config contracts
- 选择一条目标态链路做首个接入切片：
  - `scan -> welcome -> brand -> product -> ai`

## P2

- 将原型占位页逐步替换为真实业务实现
- 为品牌后台和超管后台补独立工程入口
- 在目标态应用中接入 CloudBase 认证、配置发布和事件采集
