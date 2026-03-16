# Next Steps

## Current Baseline

当前仓库已经完成：

- 第一波基线稳定工作
- `Phase 0` 平台骨架
- `Phase 1` 的首个 runtime-config 真实联调切片

当前主入口仍挂载 `prototypeRoutes`，但目标态工程骨架、品牌后台演示壳、CloudBase runtime-config 读取链路都已经具备继续扩展的基础。

## Done

- 建立了最小 `Vitest` 验证入口
- 修复了 `App.vue` 的样式导入顺序警告
- 为原型中已知死链补齐统一占位页
- 将当前服役的原型路由与未来目标态路由分离
- 搭建 `apps / services / packages` 目标目录骨架
- 抽离共享 contracts、鉴权上下文和 runtime-config contracts
- 完成品牌后台预览 demo、配置 CRUD demo、统一 HTTP envelope 与 request context
- 完成 CloudBase `runtime-config-gateway`、真实已发布配置读取和本地 HTTP Access 联调

## Next

### P1

- 将品牌配置编辑 demo 从本地 repository 切换到真实 CloudBase 落库
- 新增品牌列表读取与品牌切换骨架
- 新增模板授权 `template grants` 读取与校验骨架

### P2

- 将消费者端接到真实 `runtime-config` 读取链路
- 为品牌后台和超管后台补真实入口页，而不再只是 demo 壳
- 在目标态应用中接入 CloudBase 认证、配置发布和事件采集正式实现

### P3

- 将原型占位页逐步替换为真实业务实现
- 接入 AI 正式链路、事件聚合、导出任务与运营后台
