# TEA 平台完整目标态架构设计与预算评估

更新时间：2026-03-15
适用范围：基于 [requirements-spec-v2.md](./requirements-spec-v2.md) 的完整目标态方案

## 1. 设计目标

本方案面向文档中定义的完整目标态，而不是单一前端原型。目标是建设一个基于 CloudBase 的多品牌茶饮 SaaS 平台，覆盖三类终端：

1. 消费者端小程序/H5
2. 品牌管理后台
3. 平台超管后台

核心要求：

- 单一消费者入口，多品牌配置驱动
- 新增品牌时尽量不改代码
- 品牌数据隔离，平台可横向对比
- AI、活动、埋点、导出都纳入同一平台能力
- 先支持 10 到 30 个品牌并发运营，后续平滑扩容到 100+ 品牌

## 2. 架构原则

### 2.1 业务原则

- 以 `brand_id` 为全链路租户主键
- 配置驱动优先于代码硬编码
- 消费者链路优先保证可用性与首屏速度
- 后台链路优先保证权限隔离与审计
- 数据分析链路采用原始事件和聚合表分层

### 2.2 技术原则

- 用户侧能力尽量走 CloudBase Serverless，减少运维面
- 平台后台与品牌后台前后端分离
- 高时效查询和大批量导出走异步任务
- 将“在线交易/交互链路”和“统计/导出链路”解耦
- 优先在同一云内完成存储、鉴权、函数、静态托管，降低系统复杂度

## 3. 推荐总体架构

推荐采用“CloudBase 为核心的多租户 SaaS 架构 + 独立超管控制面”的双层方案。

### 3.1 为什么推荐这条路线

- 与需求文档完全对齐：CloudBase 文档库、云函数、云存储、静态托管、AI Toolkit 都是既定选型
- 对消费者端和品牌后台更友好：无需先搭完整传统后端和网关体系
- 对多品牌配置系统更友好：配置文档、模板配置、素材地址都可天然 JSON 化
- 对后续平台化更友好：把超管后台和高权限操作单独收口，避免和品牌侧权限混淆

### 3.2 总体拓扑

```mermaid
flowchart LR
    A["消费者端<br/>微信小程序 / H5"] --> G["CloudBase API Layer<br/>HTTP Functions / 云函数"]
    B["品牌管理后台<br/>Vue3 Web"] --> G
    C["超管后台<br/>Vue3 Web"] --> H["Admin Control Plane<br/>独立服务层"]

    G --> D["CloudBase 文档数据库"]
    G --> E["CloudBase 云存储 / CDN"]
    G --> F["CloudBase Auth"]
    G --> I["AI Service Adapter"]
    G --> J["Event Ingestion"]

    J --> K["原始事件表"]
    J --> L["聚合任务 / 定时任务"]
    L --> M["小时聚合表"]
    L --> N["日聚合表"]

    H --> D
    H --> E
    H --> O["Redis / Cache"]
    H --> P["Export Worker"]
    P --> E
```

## 4. 系统分层

### 4.1 体验层

#### A. 消费者端

- 形态：微信小程序为主，H5 为补充
- 技术建议：`uni-app + Vue 3`
- 责任：
  - 扫码 / scene 参数解析
  - 品牌配置加载与缓存
  - Landing Page 模板渲染
  - 主页 Tab、模块、公告动态渲染
  - AI 对话、口味测试、抽奖、礼品、优惠券等功能交互

#### B. 品牌管理后台

- 形态：独立 Web 应用，CloudBase 静态托管
- 技术建议：`Vue 3 + Vite + Vant/TDesign Admin`
- 责任：
  - 品牌资料和素材管理
  - 主题与模板选择
  - 首页模块配置
  - 活动与运营内容配置
  - 品牌数据看板
  - 品牌成员和权限管理

#### C. 超管后台

- 形态：独立 Web 应用，独立域名
- 技术建议：`Vue 3 + Vite`，部署在腾讯云 Lighthouse 或 CVM
- 责任：
  - 全平台经营分析
  - 品牌列表、状态、权限、模板授权
  - 数据导出
  - 审计和安全配置

### 4.2 业务服务层

建议按职责拆为 8 个业务域，而不是一个大而全的单体函数集。

#### 1. Tenant Config Service

- 管理 `brands`、`brand_templates`、`brand_theme_versions`
- 输出消费者端可直接渲染的品牌配置 DTO
- 负责版本号、缓存失效、默认品牌降级策略

#### 2. Asset Service

- 负责素材上传签名、目录约束、文件元数据落库
- 负责品牌素材和平台模板素材分域存放
- 负责导出文件和报表文件写回 COS

#### 3. Consumer Experience Service

- 提供首页、产品、活动、优惠券、二维码链路相关接口
- 管理扫码上下文、SKU 透传、品牌访问会话

#### 4. AI Interaction Service

- 负责 AI 会话创建、上下文拼接、模型适配、限流、日志记录
- 把品牌人设、欢迎语、品牌知识、SKU 信息拼入提示词
- 把 AI 调用数据写入 `ai_sessions`、`ai_messages` 和 `events`

#### 5. Campaign Service

- 负责抽奖、活动、优惠券、手机号绑定等营销能力
- 负责幂等、防刷、库存扣减、中奖记录

#### 6. Analytics Ingestion Service

- 统一采集事件
- 规范化事件结构
- 写入原始事件表
- 推送到异步聚合任务

#### 7. Dashboard Query Service

- 面向品牌后台和超管后台输出聚合查询接口
- 提供小时、日维度看板查询
- 提供排行榜、漏斗、转化、活动 ROI 计算

#### 8. Export Service

- 接收导出请求
- 生成异步任务
- 将结果写入对象存储
- 回传下载地址与状态

### 4.3 平台能力层

- CloudBase 文档数据库：业务主库
- CloudBase 云存储：品牌资产、模板素材、导出文件
- CloudBase CDN：消费者端图片与静态资源加速
- CloudBase Auth：品牌侧登录与身份鉴权
- 云函数：业务 API 主入口
- 定时任务：聚合、清理、报表生成
- Redis：缓存热点聚合结果、导出状态、限流键

## 5. 核心模块设计

## 5.1 多品牌配置引擎

### 输入

- `brand_id`
- 入口参数：二维码 query、scene、活动参数、SKU 参数

### 输出

- 品牌主题
- Landing 模板
- 首页模板
- Tab 配置
- 模块开关
- 运营内容
- AI 角色配置

### 建议实现

- 消费者端启动时请求 `GET /runtime/brand/:brandId`
- 服务端把多张配置表聚合成一份运行时配置
- 返回示例：
  - `theme`
  - `assets`
  - `homepage`
  - `ai_profile`
  - `feature_flags`
  - `version`

### 缓存策略

- 本地缓存 24 小时
- 带 `version` 字段
- 当 `version` 变化时，下次启动拉新配置
- 拉取失败时读取最近一次成功缓存

## 5.2 模板系统

模板建议拆为三层：

1. 平台模板骨架
2. 品牌模板参数
3. 品牌内容实例

### 平台模板骨架

- `classic`
- `trendy`
- `minimal`
- 首页模板 `grid` / `card`

### 品牌模板参数

- 主色、强调色、背景色、字体风格
- Hero 区结构参数
- Banner 顺序
- 卡片样式参数

### 品牌内容实例

- slogan
- welcome copy
- story images
- banners
- announcements

这样做的好处是：品牌方能自定义风格和内容，但不会破坏基础布局约束。

## 5.3 权限与租户隔离

权限必须在三层同时生效：

1. 前端菜单与页面守卫
2. API 层品牌归属校验
3. 数据层查询条件强制注入 `brand_id`

### 角色建议

- `consumer`
- `brand_admin`
- `brand_editor`
- `brand_viewer`
- `super_admin`
- `ops_auditor`

### 关键规则

- 品牌侧任何写操作都必须校验 `operator.brand_id == target.brand_id`
- 超管侧可跨品牌操作，但必须写审计日志
- 导出和敏感配置变更必须保留审计记录

## 5.4 数据分析架构

建议采用“三层数据模型”。

### 第一层：业务源表

- `brands`
- `brand_users`
- `brand_templates`
- `products`
- `campaigns`
- `coupons`
- `ai_sessions`
- `ai_messages`

### 第二层：原始事件表

- `events_raw`
- 只追加，不做复杂更新
- 每条事件都带 `brand_id`、`event`、`timestamp`、`date`、`hour`

### 第三层：聚合表

- `events_hourly`
- `events_daily`
- `brand_kpi_daily`
- `platform_kpi_daily`

### 为什么不直接实时扫原始表

- 品牌后台和超管后台会频繁查询
- 小时和日维度指标天然适合预聚合
- 导出和排行容易拖慢线上交互接口

## 5.5 AI 架构

AI 模块建议拆成 4 段：

1. Prompt Assembly
2. Model Adapter
3. Conversation Storage
4. Analytics Hook

### Prompt Assembly

输入：

- 品牌 AI 名称
- 欢迎语
- 品牌风格
- SKU / 品类知识
- 用户上下文

输出：

- 标准化 system prompt

### Model Adapter

- 屏蔽具体模型差异
- 支持后续切换不同模型供应商
- 对外统一返回流式 chunk

### Conversation Storage

- `ai_sessions`
- `ai_messages`
- 每轮对话写事件

### Analytics Hook

- 每次对话写 `ai_chat`
- 热门问题可基于关键词聚合或离线聚类

## 6. 推荐数据模型

下表是建议最小主表集合。

| 表名 | 用途 | 关键字段 |
|---|---|---|
| `brands` | 品牌主配置 | `_id`, `slug`, `status`, `theme`, `homepage`, `copy`, `version` |
| `brand_members` | 品牌后台成员 | `brand_id`, `user_id`, `role`, `status` |
| `brand_templates` | 模板授权和参数 | `brand_id`, `template_id`, `permissions`, `config` |
| `assets` | 素材元数据 | `brand_id`, `type`, `cos_path`, `url`, `sort` |
| `products` | SKU 与茶品信息 | `brand_id`, `sku_id`, `name`, `category`, `brew_params` |
| `campaigns` | 活动配置 | `brand_id`, `type`, `status`, `rules`, `stock` |
| `coupons` | 优惠券 | `brand_id`, `coupon_id`, `status`, `user_id`, `used_at` |
| `ai_sessions` | AI 会话 | `brand_id`, `session_id`, `openid`, `message_count` |
| `ai_messages` | AI 消息明细 | `session_id`, `role`, `content`, `tokens`, `created_at` |
| `events_raw` | 原始埋点 | `brand_id`, `event`, `properties`, `timestamp`, `date`, `hour` |
| `events_hourly` | 小时聚合 | `brand_id`, `date`, `hour`, `event`, `count` |
| `events_daily` | 日聚合 | `brand_id`, `date`, `event`, `count` |
| `audit_logs` | 审计 | `operator_id`, `role`, `action`, `target_type`, `target_id` |
| `export_jobs` | 导出任务 | `job_id`, `scope`, `status`, `file_url`, `created_by` |

## 7. 接口边界设计

## 7.1 消费者端接口

- `GET /runtime/brand/:brandId`
- `GET /brands/:brandId/products`
- `GET /brands/:brandId/products/:skuId`
- `POST /ai/chat`
- `POST /quiz/submit`
- `GET /lottery/active`
- `POST /lottery/draw`
- `POST /coupons/claim`
- `POST /events/collect`

## 7.2 品牌后台接口

- `GET /admin/brand/config`
- `PUT /admin/brand/config`
- `POST /admin/assets/upload-sign`
- `GET /admin/dashboard/overview`
- `GET /admin/dashboard/funnel`
- `GET /admin/dashboard/ai`
- `GET /admin/dashboard/campaign`
- `GET /admin/members`
- `POST /admin/members`

## 7.3 超管后台接口

- `GET /super/dashboard/platform`
- `GET /super/dashboard/brands/rank`
- `GET /super/brands`
- `POST /super/brands`
- `PUT /super/brands/:brandId/status`
- `PUT /super/brands/:brandId/template-permissions`
- `POST /super/exports`
- `GET /super/exports/:jobId`

## 8. 部署设计

## 8.1 环境划分

至少划分 4 套环境：

- `dev`
- `test`
- `staging`
- `prod`

其中：

- 消费者端和品牌后台可共用一套 CloudBase 环境，但必须隔离数据集和配置
- 超管后台建议至少 `staging` 和 `prod` 独立部署

## 8.2 部署建议

### 消费者端

- 小程序：微信发布
- H5：CloudBase 静态托管

### 品牌后台

- CloudBase 静态托管
- 通过 CloudBase Auth 登录

### 超管后台

- Lighthouse 或 CVM
- Nginx 反向代理
- 仅白名单 IP 或企业 VPN 优先

### API 层

- 主接口：CloudBase HTTP Functions
- 异步任务：定时任务 + 后台 worker

## 8.3 可观测性

需要最少接入：

- API 错误日志
- 云函数调用失败率
- AI 调用失败率
- 关键页面 PV/UV
- 导出任务失败率
- 抽奖和优惠券异常率

## 9. 安全设计

### 9.1 身份与认证

- 品牌后台：CloudBase 自定义登录
- 超管后台：独立认证域，建议 MFA
- 消费者端：微信 openid / unionid

### 9.2 鉴权

- API 网关只做身份校验
- 业务服务层做角色和租户校验
- 数据层按 `brand_id` 强制过滤

### 9.3 审计

以下动作必须审计：

- 品牌创建/停用
- 模板授权变更
- 品牌配置发布
- 成员角色变更
- 导出任务创建
- 优惠券批量发放

## 10. 技术实施路线图

以下路线图按完整目标态拆成 7 个阶段，适合 16 到 20 周交付。

## Phase 0：基础底座

周期：1 到 2 周

目标：

- 建立代码仓结构
- 创建 CloudBase 环境
- 确认品牌配置和事件主模型
- 建立 CI/CD、环境变量、日志规范

交付物：

- Monorepo 或多应用仓结构
- 基础数据库集合
- 云函数脚手架
- 统一鉴权中间件
- API 规范和错误码规范

## Phase 1：多品牌入口与主题引擎

周期：2 到 3 周

目标：

- 打通扫码和 `brand_id` 路由
- 实现运行时品牌配置加载
- 完成主题变量注入和 3 套 Landing 模板

交付物：

- 扫码入口链路
- 本地缓存和版本失效机制
- `classic / trendy / minimal`
- `grid / card` 首页模板

## Phase 2：消费者业务链路

周期：2 到 3 周

目标：

- 完成茶品详情、AI 顾问、口味测试、抽奖、优惠券

交付物：

- SKU 详情与溯源
- AI 对话页与会话存储
- 测试结果页
- 抽奖和优惠券闭环

## Phase 3：品牌管理后台

周期：3 周

目标：

- 品牌方能自己改配置和素材，并预览效果

交付物：

- 品牌信息编辑
- 主题和模板选择
- 资产上传和排序
- 首页模块配置
- PC 预览器
- 品牌成员管理

## Phase 4：埋点与聚合查询

周期：2 周

目标：

- 建立事件采集、小时聚合、日聚合能力

交付物：

- 统一事件 SDK
- 原始事件表
- 定时聚合任务
- 漏斗与排行基础接口

## Phase 5：品牌看板与超管后台

周期：3 周

目标：

- 打通品牌数据看板和超管视角

交付物：

- 品牌看板
- 平台汇总看板
- 品牌横向对比
- 品牌创建/停用/模板授权

## Phase 6：导出、安全与上线准备

周期：2 周

目标：

- 完成导出、审计、安全加固和性能压测

交付物：

- CSV / Excel 导出
- 审计日志
- MFA 和权限复核
- 预发演练
- 上线清单

## 11. 团队配置建议

## 11.1 推荐交付团队

| 角色 | 人数 | 说明 |
|---|---:|---|
| 技术负责人 / 架构师 | 1 | 负责架构、关键设计、跨端串联 |
| 前端工程师（消费者端） | 1 | 负责小程序/H5 |
| 前端工程师（后台） | 1 | 负责品牌后台和超管后台 |
| 后端 / CloudBase 工程师 | 1 | 负责云函数、鉴权、资产、活动 |
| 数据 / 平台工程师 | 0.5 到 1 | 负责埋点、聚合、导出 |
| UI/UX 设计师 | 0.5 | 负责品牌模板、后台交互和预览 |
| QA 测试工程师 | 1 | 负责功能、回归、兼容性 |
| 项目经理 / 产品经理 | 0.5 | 负责排期、验收、跨角色协调 |

总计：5.5 到 7 人月配置并行

## 11.2 工期判断

- 快速压缩版：14 到 16 周，风险较高
- 推荐版：16 到 20 周
- 稳妥版：20 到 24 周，适合有多轮验收和品牌试点

## 12. 人力报价评估

以下为中国一线到新一线城市中高级团队的经验估算，不是官方定价，按完整目标态定制开发口径计算。

## 12.1 月度人力成本假设

| 角色 | 月成本估算（人民币） |
|---|---:|
| 技术负责人 / 架构师 | 45,000 - 60,000 |
| 前端工程师（消费者端） | 28,000 - 40,000 |
| 前端工程师（后台） | 28,000 - 40,000 |
| 后端 / CloudBase 工程师 | 32,000 - 45,000 |
| 数据 / 平台工程师 | 32,000 - 45,000 |
| UI/UX 设计师 | 20,000 - 30,000 |
| QA 工程师 | 18,000 - 25,000 |
| PM / 产品 | 20,000 - 35,000 |

## 12.2 推荐总报价

### 方案 A：精简交付版

- 团队：5 到 6 人
- 工期：4 到 4.5 个月
- 报价：`88 万 - 108 万`
- 适合：预算敏感，希望尽快落地，但接受一定范围内的返工和阶段性能力滞后

### 方案 B：推荐标准版

- 团队：6 到 7 人
- 工期：4.5 到 5 个月
- 报价：`128 万 - 168 万`
- 适合：希望把消费者端、品牌后台、超管后台、分析导出基本一次做全

### 方案 C：稳妥企业版

- 团队：7 到 9 人
- 工期：5 到 6 个月
- 报价：`180 万 - 240 万`
- 适合：要求更高稳定性、更完整数据体系、更多品牌试点和更强上线保障

## 12.3 我给你的建议报价

如果这是一个要拿去真实招商、给品牌方演示、并准备长期运营的平台，建议按：

- 对外预算：`140 万 - 160 万`
- 内部保底预算：`120 万 - 135 万`

这样更接近“能交付、能上线、能运营”的真实区间。

## 13. 云资源成本评估

以下成本按“完整目标态上线后，首年 10 到 30 个品牌、早中期流量规模”估算。

## 13.1 固定资源建议

### 开发 / 测试环境

- CloudBase 标准版：`199 元/月`
- 用途：测试环境、联调环境、品牌后台预发

### 生产环境

- CloudBase 企业版：`999 元/月`
- 用途：正式环境，承载核心数据库、云函数、云存储、CDN 配额

### 超管后台服务器

推荐用腾讯云 Lighthouse：

- 入门可用：2 核 8GB 80GB SSD 7Mbps，`95 元/月`
- 推荐稳定：4 核 8GB 180GB SSD 12Mbps，`230 元/月`
- 更稳妥：4 核 16GB 220GB SSD 14Mbps，`325 元/月`

### 可选缓存层

- Redis 建议预留：`200 - 500 元/月`
- 用途：聚合查询缓存、导出状态、限流

### 对象存储增量

- COS 标准存储：`0.15 元/GB/月` 起
- 如果品牌素材约 200GB，月成本大约 `30 元`
- 如果素材增长到 1TB，月成本大约 `150 元`

### 可选云托管

如果后期把长连接 AI 服务、复杂导出 worker 或图像处理服务放进 CloudBase Run：

- 环境费：`1199 元/月`
- 另加 CCU 资源包费用

因此，V1 阶段不建议默认启用 CloudBase Run，只有出现长时任务、流式处理瓶颈时再上。

## 13.2 月度成本估算

### 低配运行

- CloudBase 生产：999
- CloudBase 测试：199
- 超管后台：95
- COS 增量：30 到 80
- Redis / 监控 / 域名杂项：200 到 500

合计：`1,523 - 1,873 元/月`

### 推荐运行

- CloudBase 生产：999
- CloudBase 测试：199
- 超管后台：230
- Redis：300
- COS：50 到 150
- 日志、监控、短信、域名杂项：300 到 800

合计：`2,078 - 2,678 元/月`

### 稳妥运行

- CloudBase 生产：999
- CloudBase 测试：199
- 超管后台：325
- Redis：500
- COS：100 到 300
- 日志 / 监控 / 短信 / 安全：500 到 1200
- 可选 CloudBase Run：1199 起

不含 CloudBase Run：`2,623 - 3,523 元/月`

含 CloudBase Run：`3,822 - 4,722 元/月` 起

## 13.3 首年云成本估算

### 不上 CloudBase Run

- 推荐区间：`2.5 万 - 4.2 万 / 年`

### 上 CloudBase Run

- 推荐区间：`4.5 万 - 8 万 / 年`

## 13.4 不含项说明

以下费用建议单独列预算，不纳入基础云资源包：

- 大模型 token 调用费
- 微信认证、小程序认证相关费用
- 短信包
- 第三方风控
- BI 报表工具或外部分析工具

其中 AI 费用波动最大，建议按“每月对话量”单独测算。

## 14. 风险与控制点

### 14.1 最大风险

- 多品牌配置模型先天复杂，若不先把配置边界定义清楚，后面会不断返工
- 品牌后台如果允许过度自由编辑，会把模板系统拖成低代码系统
- 超管分析如果直接扫原始事件，后期性能会明显出问题
- AI、抽奖、优惠券都是投诉敏感模块，必须有审计和幂等

### 14.2 控制建议

- 模板和配置项必须先定白名单
- Phase 1 就定下运行时配置 DTO，不允许各端各自拼装
- Phase 4 前不得把“原始事件直查”当正式方案
- 上线前必须做品牌隔离和权限穿透测试

## 15. 结论

如果按完整目标态做，这不是一个单纯的小程序项目，而是一个：

- 多租户配置平台
- 多终端内容与营销平台
- 带 AI 与数据分析能力的轻量 SaaS 平台

从投入角度看：

- 合理交付周期：`16 - 20 周`
- 合理项目报价：`128 万 - 168 万`
- 合理首年云成本：`2.5 万 - 4.2 万`

如果需要压缩预算，最优做法不是强砍报价，而是先缩范围，按阶段上线。

## 16. 官方价格参考

- CloudBase 价格文档：https://cloud.tencent.com/document/product/876/127357
- CloudBase 套餐升级公告（含配额示例）：https://cloud.tencent.com/document/product/876/75212
- CloudBase Run 定价：https://cloud.tencent.com/document/buy-guide/1243/90265
- 腾讯云 Lighthouse 价格页：https://cloud.tencent.com/product/lighthouse/pricing
- Lighthouse 国内通用型套餐调价公告：https://cloud.tencent.com/document/product/1207/119345
- Lighthouse 入门型套餐调价公告：https://cloud.tencent.com/announce/detail/2154
- COS 产品页：https://cloud.tencent.com/product/cos

