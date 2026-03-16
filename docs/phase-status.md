# Phase Status

## 当前结论

当前仓库已经完成两层关键工作：

- `Phase 0` 平台底座：完成
- `Phase 1` 首波并发切片（WBS5/6 主攻）：进行中，已形成可运营骨架

这里的“首波并发切片”特指围绕 `runtime-config`、`analytics rollup`、`dashboard`、`consumer event` 的真实合同与可验证链路，不包含真实品牌后台完整 CRUD，不包含消费者端完整业务闭环。

## 已完成内容

### Phase 0

- 当前原型路由已稳定，死链已有统一占位承接
- `prototypeRoutes` 与 `targetRoutes` 已分离，避免原型链路与目标态链路混杂开发
- 已建立最小测试基线与构建验证流程
- 已搭好 `apps / services / packages` 目标骨架
- 已补 auth、runtime-config、events、HTTP envelope、telemetry、request context 等基础 skeleton

### Phase 1 当前切片

- 品牌后台预览 demo 已支持：
  - 角色切换
  - `draft / published` 来源切换
  - 版本切换
  - 成功 / 失败 / forbidden / not-found 展示
- 品牌配置编辑 demo 已支持：
  - 版本状态读取
  - 保存草稿
  - 发布草稿
  - `aiName / aiWelcome` 品牌人格字段编辑与历史版本回填
  - 发布前检查清单与阻塞项提示
- 品牌后台首页已支持：
  - 通过 `admin-activity.list` contract 读取后台活动流
  - 通过品牌看板入口进入 KPI 指标 demo
- 埋点与分析底座已支持：
  - `eventsRepository` 白名单、批量上限、品牌归属校验
  - `runtime-config-gateway` 的 `collectEvents` 原始事件写入动作
  - `analytics.brand-overview` 品牌指标查询合同
  - `analytics.brand-daily-rollups` 品牌日汇总合同
  - `analytics.rollup-status` 聚合任务状态与调度滞后合同
  - `analytics.rollup-run` 手动执行日聚合合同与平台快照写入骨架
  - `analytics.rollup-run` 执行参数扩展（`dateFrom / dateTo / brandId / forceRebuild`）
  - `analytics.rollup-status` 运行时指标扩展（`lastSuccessAt / lastFailureAt / pendingDates / lagDays / nextRunAt`）
  - `analytics.rollup-history` 新增聚合执行历史合同
  - `getBuildInfo` 网关构建信息诊断动作，可用于确认云上是否已运行最新网关代码
  - `analytics.brand-timeseries` 小时/天趋势查询合同
  - `analytics.platform-overview` 平台级总览合同
  - 消费者端页面级 `page_view` 埋点 helper 与品牌首页 / AI / 问卷接入
  - 品牌看板 KPI + 趋势图表 demo 页面
  - 品牌看板维度切换（`day / 7d / 30d`）与空/异常态
  - super-admin 平台汇总看板（含聚合调度状态摘要）
  - super-admin 品牌横向对比页 `/super/platform/brands`
  - super-admin 品牌管理第一页
  - super-admin 品牌纵深页，已接入品牌版本、模板授权和活动流聚合视图
  - super-admin 品牌纵深页已支持品牌状态切换动作
- CloudBase 环境 `prod-2gijgxup3e1a84b0` 已完成联调：
  - 集合 `brand_runtime_configs`
  - 种子文档已写入
  - 云函数 `runtime-config-gateway`
  - HTTP Access `/runtime-config/document`
- 本地读取链路已支持通过环境变量直接切到 CloudBase HTTP Access
- 消费者端剩余入口已继续接入 runtime modules：
  - `chat`
  - `coupons`
  - `user` 页面菜单入口
  - 品牌首页 / AI / 问卷的页面级埋点接线
  - 问卷提交后的 AI 结果归档与结果页回看提示
  - 本地消费者身份 bridge 与 AI / chat 页共享 `session_id`
  - `/login` 已替换为真实可演示的微信登录页
  - 登录状态已与 `Authorization` 请求头和 AI / chat 入口打通
  - 问卷提交流程已接入共享的消费者认证上下文，会带上 `openid / user_id / session_id`
  - 消费者关键事件 `quiz_submit / ai_reply / coupon_claim / lottery_draw` 已接入统一字段与幂等键规则
  - 消费者事件批量上报与失败重试队列已落地

## 本阶段未做的内容

这些内容不是遗漏，而是本轮有意延期：

- 真实品牌配置后台完整 CRUD
- 品牌列表管理
- 模板授权 `template grants`
- 超管后台深层管理界面（深层 CRUD / 权限治理）
- 消费者端 `uni-app x` 正式接入
- AI 正式链路、聚合任务调度自动化、导出任务正式实现

## 推荐下一阶段

如果继续按当前优先级推进，下一阶段建议只做这 3 条：

1. 真实配置编辑与模板授权深层 CRUD
2. 聚合任务调度自动化（定时触发、失败告警、重跑策略）与云上证据固化
3. 消费者端正式 AI 会话链路与业务闭环

## 收口口径

如果只问“当前 phase 是否可以结束”，答案是：阶段性可收口，但建议继续推进下一波。

原因是当前阶段目标已经从“原型稳定化”推进到“真实合同驱动 + 聚合可观测 + 看板可运营 + 消费者关键事件闭环骨架”，继续无序扩展收益会下降。更合理的做法是以当前状态为稳定基线，按 WBS 剩余高价值项继续并发推进。
