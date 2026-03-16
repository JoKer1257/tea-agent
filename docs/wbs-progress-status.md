# TEA 平台 WBS 完成度清单

更新时间：2026-03-16  
统计口径：基于当前主开发线 `codex/feature-phase1-admin-foundations` 的真实代码、测试和 CloudBase 联调状态  
说明：这里的百分比是项目管理口径，不是代码行数口径。优先按“是否形成可交付能力”判断。

## 1. 总体结论

- 一期完整 WBS 总完成度：约 `72% - 78%`
- 已经完成较扎实的部分：
  - `WBS 1 项目基础底座`
  - `WBS 2 多品牌入口与主题引擎`
  - `WBS 4 品牌管理后台` 的骨架级能力
- 仍然是主要工作量的部分：
  - `WBS 3 消费者业务完整闭环`
  - `WBS 5 埋点与聚合查询`
  - `WBS 6 品牌看板与超管后台`
  - `WBS 7 导出、安全与上线准备`

## 2. 顶层进度

| WBS | 模块 | 当前估算 | 状态 |
|---|---|---:|---|
| 1 | 项目基础底座 | 85% - 90% | 基本完成 |
| 2 | 多品牌入口与主题引擎 | 80% - 85% | 基本完成 |
| 3 | 消费者业务链路 | 62% - 68% | 进行中 |
| 4 | 品牌管理后台 | 50% - 55% | 进行中 |
| 5 | 埋点与聚合查询 | 74% - 80% | 进行中 |
| 6 | 品牌看板与超管后台 | 70% - 76% | 进行中 |
| 7 | 导出、安全与上线准备 | 10% - 15% | 未开始 |

## 3. 详细清单

### 3.1 WBS 1：项目基础底座

已完成：
- 多应用 / 多服务骨架
- 测试基线、路由 smoke、构建基线
- CloudBase 环境联调
- HTTP contract、envelope、request context、telemetry skeleton
- runtime-config、template grants、brand catalog 的 CloudBase 读取链路

进行中：
- 多环境治理仍偏轻，当前以 `prod` 联调为主
- CI/CD 仍是“可人工执行”，不是完整流水线

未完成：
- 完整 `dev / test / staging / prod` 自动化初始化
- Redis/幂等基础设施正式落地
- 完整 `auth_tokens / sessions` 数据模型与续期机制

### 3.2 WBS 2：多品牌入口与主题引擎

已完成：
- `runtime-config.get / versions / save-draft / publish / rollback`
- `runtime-config.preflight`
- 模板授权校验与发布拦截
- 品牌预览 demo、配置编辑 demo、历史版本回填、回滚
- `aiName / aiWelcome` 品牌人格字段已接入后台配置、消费者 store 和 AI 首屏欢迎语
- runtime modules 开关、主题变量注入骨架
- published 配置从 CloudBase 真环境读取

进行中：
- 模板切换和主题编辑仍是骨架级，不是完整管理台体验
- 运行时 provider 已联通，但发布审计还主要靠推导与 demo 级日志

未完成：
- 小程序/H5 的 `scene/query` 全入口解析
- Landing 模板族、首页模板族的完整产品化
- 本地缓存失效和多端一致性治理

### 3.3 WBS 3：消费者业务链路

已完成：
- 品牌入口读取 runtime-config
- `/login` 已接入可演示的微信登录骨架
- 登录结果已同步写入消费者本地身份与 AI 会话 bridge
- 共享 API 请求已支持消费者 token 请求头
- 问卷提交已接入共享消费者认证上下文，会带上 `openid / user_id / session_id`
- 品牌首页、商品页、AI、抽签、问卷、茶礼等多页面的 runtime modules 守卫
- AI 页面已开始消费品牌人格字段作为欢迎语
- 问卷链路和部分结果页/礼品页的降级处理
- `chat / coupons / user` 剩余入口已接入模块级守卫或菜单隐藏
- 问卷提交后的 AI 结果已开始归档到本地会话档案，结果页可展示最近一次归档摘要
- 本地消费者身份 bridge 已落地，AI 页与 chat 页可共享稳定 `openid / user_id / session_id`
- 已补齐 `quiz_submit / ai_reply / coupon_claim / lottery_draw` 关键业务事件并统一事件字段
- 前端埋点已接入批量上报、失败重试与幂等键规则（`brandId + sessionId + event + tsBucket`）

进行中：
- 品牌内容渲染仍偏 demo 化
- AI、问卷、抽奖、优惠券等业务还没有真正形成端到端闭环

未完成：
- 匿名用户 / 微信身份 / 手机号绑定 / 消费者 Token 全链路
- AI 正式会话接口、上下文拼接、消息落库
- 推荐逻辑正式接入
- 抽奖结果落库、优惠券状态管理、活动幂等

### 3.4 WBS 4：品牌管理后台

已完成：
- 品牌列表骨架
- 模板授权列表、授权状态切换、发布影响提示
- 配置编辑页、保存草稿、发布、回滚、历史版本加载
- 配置编辑页已支持品牌 AI 名称和欢迎语字段
- 配置编辑页已支持发布前检查清单
- 预览和配置编辑之间的核心骨架闭环
- 后台首页发布就绪摘要与最近操作活动流
- 后台活动流已支持走独立后端 contract / gateway action

进行中：
- 最近操作目前已是 live-capable 组合流，但还不是真实审计表直读
- 模板推荐动作已可执行，但发布前检查清单还不够完整

未完成：
- 品牌资料完整编辑
- 素材上传与素材管理界面
- Tab 配置管理、模块配置管理完整表单
- 品牌成员、角色、权限控制

### 3.5 WBS 5：埋点与聚合查询

已完成：
- events / idempotency 的 contract skeleton
- 一些错误 envelope 和 request trace 的底座准备
- `eventsRepository` 已补齐白名单、批量上限、品牌归属和原始记录规范化
- `runtime-config-gateway` 已支持 `collectEvents`
- `analytics.brand-overview` 已形成品牌 KPI 查询合同
- CloudBase gateway client 已支持 `collectEvents / getBrandOverviewMetrics`
- 消费者端页面级 `page_view` 埋点 helper 已落地，并接入品牌首页 / AI / 问卷页
- `analytics.brand-timeseries` 已形成小时/天趋势合同
- CloudBase gateway client 已支持 `getBrandTimeseriesMetrics`
- `analytics.brand-daily-rollups` 与 `analytics.platform-overview` 已形成聚合查询合同
- CloudBase gateway client 已支持 `getBrandDailyRollups / getPlatformOverviewMetrics`
- `analytics.rollup-status` 已形成聚合任务状态与调度滞后合同
- `analytics.rollup-run` 已形成手动执行聚合合同，并支持平台快照与品牌日汇总写入骨架
- `analytics.rollup-run` 已支持 `dateFrom / dateTo / brandId / forceRebuild` 执行参数
- `analytics.rollup-status` 已补齐 `lastSuccessAt / lastFailureAt / pendingDates / lagDays / nextRunAt`
- `analytics.rollup-history` 已落地，可查询最近聚合执行记录
- CloudBase gateway client 已支持 `getRollupHistory` 与扩展后的 rollup-run / rollup-status 合同
- `getBuildInfo` 已形成网关构建信息诊断动作，用于判断云上是否在跑最新网关代码

未完成：
- `events_raw_phase1 / events_daily_rollups_phase1 / analytics_platform_snapshots_phase1 / analytics_rollup_runs_phase1` 云上写入验证仍需补齐全量证据
- 调度任务自动化（定时触发、失败告警、重跑策略）仍待产品化
- 品牌与平台分析接口仍需补齐更细粒度筛选与导出能力

### 3.6 WBS 6：品牌看板与超管后台

已完成：
- 品牌看板 KPI demo 页面
- 品牌后台首页已增加 “品牌看板骨架” 入口
- 看板已能消费品牌 KPI 合同并按品牌切换展示
- 品牌看板已补趋势柱状块与摘要卡片，能消费 live-capable timeseries contract
- 品牌看板已支持 `day / 7d / 30d` 维度切换，并消费 `overview / timeseries / rollups / history`
- 品牌看板已补齐加载中、空数据、异常态
- super-admin 平台汇总看板已接入聚合调度状态摘要
- super-admin 品牌管理第一页已落地
- super-admin 品牌纵深页已落地，已接入品牌版本、模板授权和活动流聚合视图
- super-admin 品牌纵深页已支持品牌状态切换动作
- super-admin 品牌横向对比页 `/super/platform/brands` 已落地并接入真实聚合合同

未完成：
- 超管品牌管理深层 CRUD
- 超管模板授权管理
- 平台看板图表交互细节（筛选、钻取、导出）仍需补齐

### 3.7 WBS 7：导出、安全与上线准备

已完成：
- 部分审计思路、错误码与发布回滚骨架

未完成：
- 导出任务创建 / worker / 结果查询
- 审计日志正式数据源
- MFA、高权限复核、IP 策略
- 压测、灰度、上线 checklist

## 4. 剩余工作量最大的 6 个块

1. 消费者端身份体系与正式业务闭环
2. 品牌后台完整管理能力
3. 埋点聚合任务与分析接口扩展
4. 超管后台深层 CRUD 与权限治理
5. 看板深层分析能力（筛选、钻取、导出）
6. 导出与安全上线

## 5. 是否适合并发开发

可以，而且现在已经适合进入“按能力切片 + 每个功能一个 worktree + 多 Agent 并发”的模式。

### 5.1 推荐 Agent 分工

- `Task Coordination Agent`
  - 负责拆分任务、安排依赖、维护并发节奏
  - 适合总控 WBS 子任务和合流顺序

- `System Integration Agent`
  - 负责 CloudBase、云函数、数据库、鉴权、审计、导出等后端和集成能力
  - 适合：WBS 1、WBS 5、WBS 7、WBS 6 后端部分

- `Frontend Development Agent`
  - 负责品牌后台、消费者端页面、状态管理、运行时模块守卫
  - 适合：WBS 2、WBS 3、WBS 4 前端部分

- `UI/UX Design Agent`
  - 负责后台交互、消费者端降级态、配置页体验、看板视觉
  - 适合：WBS 4、WBS 6

- `Data Analysis Agent`
  - 负责埋点模型、指标定义、聚合口径、看板指标设计
  - 适合：WBS 5、WBS 6

- `Knowledge Management Agent`
  - 负责同步架构、WBS、阶段状态、联调文档
  - 适合：横向支撑任务 11.3

### 5.2 当前最适合并行的任务组

下面这 3 组可以并发，而且彼此依赖较低：

1. 品牌后台完善组
- 品牌资料编辑
- 主题与模板配置
- 素材管理

推荐 agent：
- `Frontend Development Agent`
- `UI/UX Design Agent`

2. 消费者业务闭环组
- 身份接入
- AI/问卷/抽奖/优惠券闭环
- 运行时模块正式消费

推荐 agent：
- `Frontend Development Agent`
- `System Integration Agent`

3. 埋点与分析底座组
- 页面采集封装
- 小时/日聚合任务
- 平台级分析接口
- 看板图表数据接口

推荐 agent：
- `System Integration Agent`
- `Data Analysis Agent`

### 5.3 并发开发建议

- 每个功能一个 worktree
- 每个 worktree 只承载一个明确交付点
- 每次并发建议最多 2 到 3 条功能线
- 合流顺序固定为：
  - 先底座
  - 再页面
  - 再全量验证
- 每完成一个功能切片，必须同步更新文档后才能视为完成

### 5.4 文档更新要求

这是后续并发开发的强制规则，不是建议项。

- 每完成一个 feature worktree，至少同步更新一份进度文档
- 如果功能改变了阶段完成度、WBS 状态或下一步计划，必须更新：
  - `docs/wbs-progress-status.md`
  - `docs/phase-status.md`
- 如果功能改变了启动方式、环境变量、联调方式或开发流程，必须补充更新：
  - `README.md`
- 如果功能引入了新的接口、能力边界或执行约束，必须更新对应设计文档或计划文档

推荐执行顺序：

1. 功能实现与测试通过
2. 更新对应文档
3. 再进行 cherry-pick / 合流
4. 合流后做一次全量验证

推荐使用的 agent：

- `doc-updater`
  - 负责每个功能完成后的文档同步
- `project-management-studio-producer`
  - 负责检查文档是否和代码状态一致
- 每一条 feature worktree 必须自带目标测试后再 cherry-pick 回主线

## 6. 下一轮推荐顺序

如果继续往下做，建议下一轮就按并发模式推进这 3 条：

1. `品牌后台完整管理能力`
2. `消费者身份与真实业务闭环`
3. `埋点聚合任务与看板图表化`

这 3 条做完，整体完成度会从当前的 `40% - 45%` 明显推进到 `50%+`。
