# TEA 平台详细设计 v1

更新时间：2026-03-15
状态：草案 v1
适用范围：完整目标态一期实施
关联文档：

- [requirements-spec-v2.md](./requirements-spec-v2.md)
- [full-target-architecture-budget.md](./full-target-architecture-budget.md)
- [technical-milestones.md](./technical-milestones.md)
- [adr-p0-architecture-decisions.md](./adr-p0-architecture-decisions.md)

## 1. 文档目标

本文档把当前已经确认的架构决策进一步展开为可实现的详细设计，重点覆盖以下八个一期关键模块：

1. 品牌配置发布模型
2. 用户身份模型
3. 数据访问与租户隔离分层
4. 导出任务状态机与执行链路
5. 模板权限模型
6. Auth Token 三源统一方案
7. 幂等与防重机制
8. 事件采集接口设计

这八部分是后续 WBS、接口实现、测试用例设计和人天估算的直接依据。

## 2. 一期详细设计范围

本设计只覆盖一期必须先落地的核心机制，不包括：

- 礼品商城完整交易域
- 低代码页面搭建器
- 多模型动态路由编排
- 高级 BI / 数仓体系
- 实时消息推送（WebSocket）

## 3. 总体结构

```mermaid
flowchart TB
    A["Consumer App<br/>Mini Program / H5"] --> G["API Gateway / HTTP Functions"]
    B["Brand Admin"] --> G
    C["Super Admin"] --> H["Admin API Layer"]

    G --> S1["Config Service"]
    G --> S2["Identity Service"]
    G --> S3["Interaction Service"]
    G --> S4["Event Service"]
    G --> S7["Auth Service"]

    H --> S1
    H --> S5["Export Service"]
    H --> S6["Audit Service"]
    H --> S8["Template Service"]

    S1 --> D1["brands / brand_config_versions"]
    S2 --> D2["users / user_identities / user_brand_profiles"]
    S3 --> D3["products / campaigns / coupons / ai_sessions / ai_messages"]
    S4 --> D4["events_raw / events_hourly / events_daily"]
    S5 --> D5["export_jobs / COS"]
    S6 --> D6["audit_logs"]
    S7 --> D7["auth_tokens / sessions"]
    S8 --> D8["brand_template_grants"]

    G --> R["Repository Layer"]
    H --> R
```

## 4. 配置发布模型详细设计

## 4.1 设计目标

品牌后台编辑配置时，必须支持：

- 草稿编辑
- 预览验证
- 手动发布
- 历史版本回滚
- 发布审计

消费者端永远只消费“最新已发布版本”。

## 4.2 数据模型

建议把品牌主信息与配置版本拆开。

### 表 1：`brands`

用途：存放品牌稳定元信息和当前发布指针。

建议字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `_id` | string | 品牌主键 |
| `slug` | string | 品牌唯一短标识 |
| `name` | string | 品牌名称 |
| `status` | enum | `active / inactive / trial` |
| `current_published_config_id` | string | 当前已发布配置 ID |
| `draft_config_id` | string | 当前草稿配置 ID |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 表 2：`brand_config_versions`

用途：存放完整配置快照。

建议字段：

| 字段 | 类型 | 说明 |
|---|---|---|
| `_id` | string | 配置版本主键 |
| `brand_id` | string | 品牌 ID |
| `version` | int | 发布版本号，单品牌递增 |
| `schema_version` | string | 配置结构版本，用于跨版本迁移查询 |
| `status` | enum | `draft / published / archived` |
| `payload` | json | 完整配置快照 |
| `published_by` | string | 发布人 |
| `published_at` | datetime | 发布时间 |
| `rollback_from` | string | 若为回滚发布，记录来源配置 ID |
| `change_summary` | string | 变更说明 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

## 4.3 `payload` 结构约束

`payload` 建议分为 6 个一级块：

```json
{
  "schema_version": "1.0.0",
  "template_id": "classic",
  "theme": {},
  "assets": {},
  "copy": {},
  "homepage": {},
  "ai_profile": {},
  "feature_flags": {}
}
```

关键要求：

- 后台和消费者端都不能直接拼字段
- 一切运行时渲染都从统一 DTO 读取
- 新增配置字段必须显式升级 `schema_version`
- `schema_version` 与表结构一级字段保持一致，便于跨版本迁移

## 4.4 状态流转

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Draft: 保存草稿
    Draft --> Published: 发布
    Published --> Archived: 被新版本替代
    Archived --> Published: 回滚发布
```

### 规则

- 草稿只有一个活动版本
- 发布时生成新的 `published` 版本
- 上一个 `published` 自动转 `archived`
- 回滚不是改老记录状态，而是基于老版本生成新的 `published`

## 4.5 接口设计

### 品牌后台

- `GET /admin/brand/config/draft`
- `PUT /admin/brand/config/draft`
- `POST /admin/brand/config/publish`
- `GET /admin/brand/config/history`
- `POST /admin/brand/config/rollback`
  - Body: `{ "source_config_id": "xxx", "change_summary": "回滚原因" }`
- `GET /admin/preview/runtime-config`

### 消费者端

- `GET /runtime/brand/:brandId`

返回内容必须是“已编译”的运行时 DTO，而不是后台草稿结构原样返回。

## 4.6 运行时 DTO 输出

`GET /runtime/brand/:brandId` 输出建议：

```json
{
  "brand_id": "brand_001",
  "version": 12,
  "theme": {},
  "assets": {},
  "homepage": {},
  "ai_profile": {},
  "feature_flags": {},
  "fetched_at": "2026-03-15T12:00:00Z"
}
```

## 4.7 失败兜底

- 若读取已发布配置失败，读取最近一次本地缓存
- 若缓存也不可用，回退默认品牌
- 不允许把草稿态配置兜底给消费者端

## 5. 用户身份模型详细设计

## 5.1 设计目标

要解决的问题：

- 小程序用户身份识别
- H5 用户身份识别
- 手机号绑定后的身份归并
- 复访和转化统计统一归口

## 5.2 数据模型

### 表 1：`users`

用途：统一用户主实体。

| 字段 | 类型 | 说明 |
|---|---|---|
| `user_id` | string | 平台统一用户 ID |
| `first_brand_id` | string | 首次进入的品牌 |
| `unionid` | string | 微信 unionid，可空 |
| `phone` | string | 手机号，可空 |
| `status` | enum | `anonymous / identified / blocked` |
| `first_seen_at` | datetime | 首次访问时间 |
| `last_seen_at` | datetime | 最近访问时间 |
| `created_at` | datetime | 创建时间 |
| `updated_at` | datetime | 更新时间 |

### 表 2：`user_identities`

用途：多身份映射。

| 字段 | 类型 | 说明 |
|---|---|---|
| `_id` | string | 记录 ID |
| `user_id` | string | 归属用户 |
| `identity_type` | enum | `unionid / openid / phone / device_id` |
| `identity_value` | string | 身份值 |
| `brand_id` | string | 若为品牌侧身份则记录品牌；`unionid / phone / device_id` 类型时为 NULL，仅 `openid` 类型时记录对应品牌 |
| `created_at` | datetime | 创建时间 |

### 表 3：`user_brand_profiles`

用途：记录用户与品牌关系。

| 字段 | 类型 | 说明 |
|---|---|---|
| `_id` | string | 记录 ID |
| `user_id` | string | 统一用户 ID |
| `brand_id` | string | 品牌 ID |
| `first_visit_at` | datetime | 首次访问时间 |
| `last_visit_at` | datetime | 最近访问时间 |
| `is_phone_bound` | bool | 是否绑定手机号 |
| `visit_count` | int | 访问次数 |

## 5.3 身份归并优先级

统一归并顺序：

1. `unionid`
2. `phone`
3. `openid`
4. `device_id`

说明：

- 如果拿到 `unionid`，优先匹配已有用户
- 若用户后续绑定手机号，手机号并入同一 `user_id`
- 没有任何强身份时，先创建匿名用户

## 5.4 用户进入链路

```mermaid
sequenceDiagram
    participant App as Consumer App
    participant API as Identity Service
    participant DB as User DB

    App->>API: enter(brand_id, openid/unionid/device_id)
    API->>DB: lookup by identity priority
    DB-->>API: matched user or null
    API->>DB: create/merge user identity
    API->>DB: upsert user_brand_profile
    API-->>App: user_id + session context
```

## 5.5 业务挂接规则

以下数据都必须使用统一 `user_id`：

- AI 会话
- 口味测试
- 抽奖
- 优惠券领取 / 核销
- 手机号绑定
- 回访统计

## 5.6 边界处理

- 一个手机号只能归并到一个 `user_id`
- 同一 `unionid` 冲突时，以 `unionid` 为最高优先级
- 历史匿名行为在绑定手机号后需要可追溯合并

## 6. 数据访问与租户隔离分层

## 6.1 设计目标

品牌管理员不得访问其他品牌数据，且租户隔离不能依赖研发手工记忆。

## 6.2 分层结构

```mermaid
flowchart LR
    A["Controller / Function Entry"] --> B["Auth Middleware"]
    B --> C["Tenant Context Builder"]
    C --> D["Application Service"]
    D --> E["Repository Layer"]
    E --> F["CloudBase Database"]
```

## 6.3 关键职责

### Auth Middleware

输出：

- `actorId`
- `actorRole`
- `actorBrandId`
- `isSuperAdmin`

### Tenant Context Builder

构造：

```json
{
  "scope": "brand|platform",
  "brandId": "brand_001",
  "actorRole": "brand_admin"
}
```

### Application Service

负责业务规则，不直接拼数据库过滤条件。

### Repository Layer

负责强制租户条件注入。

## 6.4 Repository 规则

品牌域 repository 默认行为：

- 任何查询都自动附带 `brand_id == tenantContext.brandId`
- 任何写操作都校验目标记录归属品牌

超管域 repository 默认行为：

- 必须显式声明是否允许跨品牌
- 跨品牌操作必须审计

建议定义两类 repository：

- `BrandScopedRepository`
- `PlatformScopedRepository`

## 6.5 索引建议

核心表至少建立如下索引：

- `brand_id`
- `brand_id + status`
- `brand_id + updated_at`
- `brand_id + date`
- `brand_id + date + hour`

用户品牌关系表建议索引：

- `user_id + brand_id`
- `brand_id + first_visit_at`

## 6.6 接口分域策略

路径必须物理分离：

- 品牌域：`/admin/*`
- 超管域：`/super/*`
- 消费者域：`/runtime/*`, `/ai/*`, `/quiz/*`, `/lottery/*`

禁止：

- 让品牌后台通过参数切到别的品牌
- 消费者域接口复用超管查询逻辑

## 6.7 审计挂接

以下操作必须调用 Audit Service：

- 配置发布
- 配置回滚
- 品牌创建
- 品牌停用
- 成员角色变更
- 模板授权
- 导出创建

## 7. 导出任务状态机详细设计

## 7.1 设计目标

支持：

- 全平台导出
- 按品牌导出
- 按时间范围导出
- CSV / Excel

且不能阻塞在线请求链路。

## 7.2 数据模型

### 表：`export_jobs`

| 字段 | 类型 | 说明 |
|---|---|---|
| `job_id` | string | 任务 ID |
| `scope_type` | enum | `platform / brand` |
| `scope_brand_ids` | array | 导出品牌范围 |
| `date_range` | json | 时间范围 |
| `format` | enum | `csv / xlsx` |
| `status` | enum | `pending / running / succeeded / failed / expired` |
| `file_url` | string | 结果文件地址 |
| `file_size` | int | 文件大小 |
| `error_message` | string | 失败原因 |
| `created_by` | string | 创建人 |
| `created_at` | datetime | 创建时间 |
| `started_at` | datetime | 开始时间 |
| `finished_at` | datetime | 完成时间 |
| `expires_at` | datetime | 文件失效时间 |

## 7.3 状态机

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Running: worker picked
    Running --> Succeeded: file generated
    Running --> Failed: error
    Succeeded --> Expired: ttl reached
```

## 7.4 执行流程

```mermaid
sequenceDiagram
    participant UI as Admin UI
    participant API as Export API
    participant DB as export_jobs
    participant Worker as Export Worker
    participant COS as Object Storage

    UI->>API: create export job
    API->>DB: insert pending job
    API-->>UI: return job_id

    Worker->>DB: poll pending job
    Worker->>DB: mark running
    Worker->>DB: query source data
    Worker->>COS: upload file
    Worker->>DB: mark succeeded + file_url
    UI->>API: query job status
    API-->>UI: succeeded + download url
```

## 7.5 执行方式

V1 推荐：

- `export_jobs` 任务表
- 定时 worker 或后台 worker 函数

V2 扩展：

- CloudBase Run
- 独立导出服务

## 7.6 失败处理

- 失败必须回写 `error_message`
- 允许人工重试或系统重试
- 重试次数建议限制为 3 次

## 7.7 文件生命周期

建议：

- 导出文件默认保留 7 天
- 到期后状态改为 `expired`
- 文件定期清理

## 7.8 前端轮询策略

导出任务提交后，前端应采用以下轮询策略：

| 参数 | 值 | 说明 |
|------|---:|------|
| 轮询间隔 | 2 秒 | 每 2 秒查询一次任务状态 |
| 最长等待 | 60 秒 | 30 次轮询后仍为 running 则停止 |
| 超时提示 | "导出任务处理中，请稍后刷新查看" | 引导用户手动刷新 |

建议前端交互：

1. 提交导出 → 显示 Loading + "正在生成文件..."
2. 轮询中 → 显示进度条（可选）
3. 成功 → 直接下载或显示下载链接
4. 失败 → 显示错误信息 + 重试按钮
5. 超时 → 提示稍后刷新，记录任务 ID 供用户主动查询

---

## 8. 模板权限模型

## 8.1 设计目标

超管后台可控制每个品牌能使用哪些 Landing 模板，避免品牌方使用未授权模板。

## 8.2 数据模型

### 表：`brand_template_grants`

| 字段 | 类型 | 说明 |
|------|------|------|
| `_id` | string | 记录 ID |
| `brand_id` | string | 品牌 ID |
| `template_id` | string | 模板 ID（classic / trendy / minimal） |
| `granted_by` | string | 授权人（超管 ID） |
| `granted_at` | datetime | 授权时间 |
| `is_active` | bool | 授权是否生效 |

## 8.3 业务规则

- 品牌创建时，超管必须至少授权一个模板
- 品牌后台的模板选择列表，只从 `brand_template_grants` 中读取 `is_active = true` 的记录
- 吊销模板授权后，品牌当前草稿若使用该模板，下次发布时必须重新选择
- 模板授权变更必须写入 `audit_logs`

## 8.4 接口设计

### 超管后台
- `GET /super/brands/:brandId/template-grants` — 查询品牌已授权模板
- `POST /super/brands/:brandId/template-grants` — 授权模板
- `DELETE /super/brands/:brandId/template-grants/:templateId` — 吊销授权

### 品牌后台
- `GET /admin/brand/available-templates` — 返回当前品牌可用模板列表（含参数约束）

---

## 9. Auth Token 三源统一方案

## 9.1 设计目标

消费者端、品牌后台、超管后台三类终端使用不同认证源，但需要统一进入同一套 Auth Middleware，输出标准化的 Tenant Context。

## 9.2 三类 Token 来源

| 终端 | 认证方式 | Token 来源 |
|------|---------|-----------|
| 消费者端 | 微信登录 | 服务端用 `wx.login` code 换 openid/unionid 后颁发 JWT |
| 品牌后台 | CloudBase Auth | CloudBase 自定义登录后颁发 JWT |
| 超管后台 | 独立认证域 | 独立账号体系 + MFA 后颁发 JWT |

## 9.3 统一 Token Payload 结构

所有 Token 统一使用 Bearer Token（JWT 格式），Payload 结构如下：

```json
{
  "sub": "user_id 或 member_id",
  "actor_type": "consumer | brand_member | super_admin",
  "brand_id": "brand_001",
  "role": "brand_admin | brand_editor | brand_viewer | super_admin",
  "exp": 1710489600,
  "iat": 1710486000
}
```

### 消费者端 Token

```json
{
  "sub": "usr_xxx",
  "actor_type": "consumer",
  "brand_id": "brand_001",
  "openid": "oxxx",
  "unionid": "o6_bmxxx"
}
```

### 品牌成员 Token

```json
{
  "sub": "member_xxx",
  "actor_type": "brand_member",
  "brand_id": "brand_001",
  "role": "brand_admin",
  "email": "admin@example.com"
}
```

### 超管 Token

```json
{
  "sub": "super_xxx",
  "actor_type": "super_admin",
  "role": "super_admin",
  "mfa_verified": true
}
```

## 9.4 Auth Middleware 处理逻辑

```mermaid
flowchart LR
    A["Request + Bearer Token"] --> B["Decode JWT"]
    B --> C{"actor_type?"}
    C -->|"consumer"| D["Consumer Context<br/>brand_id from token"]
    C -->|"brand_member"| E["Brand Member Context<br/>brand_id + role from token"]
    C -->|"super_admin"| F["Super Admin Context<br/>platform scope"]
    D --> G["Tenant Context"]
    E --> G
    F --> G
```

## 9.5 路由守卫规则

| actor_type | 允许路径 | 禁止路径 |
|------------|---------|---------|
| consumer | `/runtime/*`, `/ai/*`, `/quiz/*`, `/lottery/*`, `/events/*` | `/admin/*`, `/super/*` |
| brand_member | `/admin/*` | `/super/*`, 其他品牌 `/admin/*` |
| super_admin | `/super/*` | `/admin/*`（必须通过 `/super/brands/:id` 下钻） |

## 9.6 Token 颁发流程

### 消费者端
1. 小程序调用 `wx.login()` 获取 code
2. 前端发送 code 到 `/auth/wechat`
3. 服务端用 code 换取 openid / unionid
4. 查找或创建统一 `user_id`（按身份合并优先级）
5. 颁发消费者 JWT，有效期 7 天

### 品牌后台
1. 邮箱 + 密码 → CloudBase Auth 登录
2. 服务端从 CloudBase Auth token 解析身份
3. 查询 `brand_members` 获取角色和 `brand_id`
4. 颁发品牌成员 JWT，有效期 24 小时

### 超管后台
1. 独立账号体系（邮箱 + 密码）登录
2. 通过 MFA 二次验证（TOTP / 短信）
3. 颁发含 `mfa_verified: true` 的超管 JWT，有效期 8 小时

---

## 10. 幂等与防重机制

## 10.1 设计目标

抽奖、领券、配置发布、导出等敏感操作必须防止重复提交或并发冲突。

## 10.2 幂等键机制

适用接口：抽奖、领券

### 请求格式

```
POST /lottery/draw
Header: Idempotency-Key: <uuid>
Body: { activity_id, ... }
```

### 服务端处理

```mermaid
flowchart TD
    A["收到请求"] --> B["Redis GET idempotency:uid:key"]
    B --> C{"缓存命中?"}
    C -->|"是"| D["返回缓存结果"]
    C -->|"否"| E["SETNX 加锁"]
    E --> F{"加锁成功?"}
    F -->|"否"| G["返回 409 Conflict<br/>请求处理中"]
    F -->|"是"| H["执行业务逻辑"]
    H --> I["Redis SET 结果 10min"]
    I --> J["返回结果"]
```

### 缓存键格式

```
idempotency:{user_id}:{Idempotency-Key}
```

### 缓存内容

```json
{
  "status": "succeeded | failed",
  "response": { /* 原始响应体 */ },
  "created_at": "2026-03-15T10:00:00Z"
}
```

### 有效期

- 成功结果缓存 10 分钟
- 失败结果缓存 1 分钟

## 10.3 抽奖防刷

除幂等键外，抽奖还需额外约束：

| 约束 | 实现 |
|------|------|
| 次数限制 | 每用户每活动抽奖次数 ≤ 活动配置上限 |
| 频率限制 | 同一用户相邻两次抽奖间隔 ≥ 5 秒 |
| 库存扣减 | 使用原子操作 `$inc` 或分布式锁 |

## 10.4 配置发布乐观锁

配置发布使用草稿版本号实现乐观锁：

```json
POST /admin/brand/config/publish
Body: {
  "draft_version": 3,
  "change_summary": "更新主题色"
}
```

服务端逻辑：

1. 查询当前草稿的 `version`
2. 若 `version != draft_version`，返回 409 Conflict："草稿已被修改，请刷新后重试"
3. 若一致，执行发布流程

## 10.5 导出参数去重

同一用户在 5 分钟内提交相同参数的导出请求，合并为同一任务：

```json
// 去重键
export_dedupe:{user_id}:{md5(参数JSON)}
```

若命中缓存，直接返回已有 `job_id`。

---

## 11. 事件采集接口设计

## 11.1 设计目标

统一消费者端埋点入口，所有用户行为事件通过单一接口采集。

## 11.2 接口定义

### 单条事件采集

```
POST /events/collect
Authorization: Bearer <consumer_jwt>
Content-Type: application/json

{
  "brand_id": "brand_001",
  "event": "page_view",
  "user_id": "usr_xxx",
  "properties": {
    "page": "/pages/home/index",
    "duration_ms": 3200
  },
  "timestamp": "2026-03-15T10:00:00Z",
  "client_id": "device_xxx"
}
```

### 批量事件采集（高频率场景）

```
POST /events/collect-batch
Authorization: Bearer <consumer_jwt>
Content-Type: application/json

{
  "events": [
    { "event": "page_view", ... },
    { "event": "click", ... }
  ]
}
```

限制：单次最多 20 条事件。

## 11.3 字段说明

| 字段 | 类型 | 必填 | 说明 |
|------|------|:----:|------|
| `brand_id` | string | ✅ | 当前品牌 ID，必须与 Token 中 `brand_id` 一致 |
| `event` | string | ✅ | 事件类型，必须在白名单内 |
| `user_id` | string | ✅ | 统一用户 ID，从 Token 解析 |
| `properties` | object | ❌ | 事件附加属性 |
| `timestamp` | string | ✅ | 客户端时间（ISO 8601） |
| `client_id` | string | ❌ | 设备标识，用于去重 |

## 11.4 事件类型白名单

| event 值 | 说明 | 必要 properties |
|----------|------|-----------------|
| `scan` | 扫码 | `sku_id`, `serial_number` |
| `page_view` | 页面浏览 | `page`, `duration_ms` |
| `quiz_start` | 测试开始 | `quiz_id` |
| `quiz_complete` | 测试完成 | `quiz_id`, `result` |
| `ai_chat` | AI 对话 | `session_id`, `message_count` |
| `lottery_draw` | 抽奖 | `activity_id`, `is_win`, `prize_id` |
| `phone_bind` | 手机绑定 | — |
| `coupon_use` | 优惠券使用 | `coupon_id`, `order_amount` |

不在白名单内的 event 直接丢弃，返回 400。

## 11.5 服务端处理流程

```mermaid
sequenceDiagram
    participant App as Consumer App
    participant API as Event API
    participant Queue as Message Queue
    participant DB as events_raw
    participant Agg as Aggregation Worker

    App->>API: POST /events/collect
    API->>API: 校验 brand_id 归属
    API->>API: 校验 event 白名单
    API->>DB: 写入 events_raw
    API-->>App: 202 Accepted
    API->>Queue: 异步触发聚合
    Queue->>Agg: 更新 events_hourly / events_daily
```

## 11.6 服务端字段补充

写入 `events_raw` 时，服务端自动补充：

```json
{
  "date": "2026-03-15",
  "hour": 10,
  "server_timestamp": "2026-03-15T10:00:01Z"
}
```

这些字段由服务端生成，不信任客户端传入值。

---

## 12. 推荐的实现顺序

按依赖关系，详细设计后的实现优先级建议如下：

1. 配置发布模型
2. 租户上下文与 repository 分层
3. Auth Token 三源统一
4. 用户身份模型
5. 模板权限模型
6. 幂等与防重机制
7. 事件采集接口
8. 导出任务状态机

理由：

- 配置和租户隔离会影响所有主链路，必须最先实现
- Auth 统一是所有接口鉴权的基础
- 用户身份会影响 AI、营销和统计
- 模板权限影响品牌后台配置首屏
- 幂等机制必须在活动接口上线前完成
- 导出是后台能力，可以稍晚，但数据模型必须先定

---

## 13. 对测试的要求

## 13.1 配置发布

- 草稿保存测试
- 发布测试（含乐观锁并发场景）
- 回滚测试
- 消费者端只读已发布测试
- 发布已吊销模板的草稿 → 验证失败

## 13.2 身份模型

- 匿名进入
- openid 命中
- unionid 合并（多个 openid 归并到同一 user_id）
- 手机号绑定合并
- 多品牌复访识别

## 13.3 租户隔离

- 品牌 A 不能读取品牌 B
- 超管可跨品牌读取
- 品牌侧导出只能导出自己品牌
- 超管接口拒绝品牌后台 Token

## 13.4 导出任务

- 创建任务
- 状态轮询
- 成功下载
- 失败重试（最多 3 次）
- 文件过期

## 13.5 幂等与防重

- 相同 `Idempotency-Key` 重复请求返回相同结果
- 抽奖超过次数限制拒绝
- 配置发布版本冲突返回 409
- 相同参数导出请求 5 分钟内合并

## 13.6 事件采集

- 非法 event type 被丢弃
- 非法 brand_id 被拒绝
- 服务端补充 date / hour 字段
- 批量采集超过 20 条拒绝

---

## 14. 下一步建议

基于本详细设计，建议直接继续生成：

1. WBS 任务拆解表
2. 人天排期表
3. 接口清单 v1（覆盖 Section 4.5 / 8.4 / 9.6 / 11.2 所有接口）
4. 数据表设计清单 v1（覆盖本文档全部 14 张主表）
