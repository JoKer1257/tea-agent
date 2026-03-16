# 2026-03-16 Phase 1 Sprint Integration

## 合流顺序

- A 线：`feat: harden rollup scheduler contracts and history`（`dfaef70`）
- C 线：`feat: complete consumer runtime event closure`（`464fe49`）
- B 线：`feat: polish dashboard analytics and platform comparison`（`425483d`）

## 本地验证

- `npx vitest run`
  - 结果：`76` files, `310` tests passed
- `npm run build`
  - 结果：构建成功（Vite 5，`dist/assets/index-BbU-NN2J.js`）

## CloudBase 联调（环境：`prod-2gijgxup3e1a84b0`）

- 函数：`runtime-config-gateway`
  - 代码更新时间：`2026-03-16 23:51:50`
  - `getBuildInfo` 返回 `supportedActions` 已包含 `getRollupHistory`
- 隔离集合：
  - `events_raw_phase1`
  - `events_daily_rollups_phase1`
  - `analytics_platform_snapshots_phase1`
  - `analytics_rollup_runs_phase1`
- `runDailyRollups`（phase1 集合）：
  - 执行成功，`rollupCount=2`，`platformSnapshot.totalEvents=6`
- `getRollupSchedulerStatus`（phase1 集合）：
  - `lagDays=0`
  - `lastSuccessAt=2026-03-16T15:53:17.569Z`
  - `pendingDates=[]`
- `getRollupHistory`（phase1 集合）：
  - 返回 1 条成功执行记录，`runId=rollup_20260316155317569_all`
- `getBrandDailyRollups`（`brand_001`）：
  - 返回 `2026-03-16` 的汇总记录，`totalEvents=4`
- `getPlatformOverviewMetrics`（phase1 集合）：
  - `activeBrands=2`
  - `totalEvents=6`

## 导航截图证据

- 首页导航截图：`var/folders/00/xj85yx5d3n1b8_mm_rfbd0s00000gn/T/playwright-mcp-output/1773676425009/page-2026-03-16T15-55-04-664Z.png`
- 福礼页导航截图：`var/folders/00/xj85yx5d3n1b8_mm_rfbd0s00000gn/T/playwright-mcp-output/1773676425009/page-2026-03-16T15-56-18-237Z.png`
