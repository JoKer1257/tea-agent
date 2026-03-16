# TEA-AGENT

当前仓库是 TEA 平台的前端原型基线。当前已经完成 `Phase 0` 底座稳定和 `Phase 1` 的第一条真实业务切片：品牌配置运行时读取、版本状态、品牌后台预览与 CRUD 骨架、CloudBase 联调链路。

## 当前状态

- 当前主入口仍是 `Vue 3 + Vite + Vant + Pinia + Vue Router`
- 运行时只注册 `src/router/prototypeRoutes.js` 中的原型路由
- `src/router/targetRoutes.js` 收口了仓库里已存在但暂未接入主入口的目标态页面
- 已补齐当前原型中的已知死链，缺失页面统一落到占位页承接
- `Phase 0` 已完成：
  - 路由边界拆分
  - 测试基线与构建清理
  - `apps / services / packages` 目标骨架
  - auth / runtime-config / events / HTTP envelope skeleton
- `Phase 1` 当前已完成：
  - `runtime-config.get` 真实 CloudBase 已发布态读取
  - 品牌后台预览 demo 的角色、版本、来源模式切换
  - 品牌配置 CRUD demo 骨架
  - CloudBase `runtime-config-gateway` 真函数与 HTTP Access 联调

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

## CloudBase 联调配置

仓库根目录提供了 `.env.example`，用于启用 `runtime-config.get` 的已发布态真实读取链路。

最小配置：

```bash
CLOUDBASE_ENV_ID=prod-2gijgxup3e1a84b0
CLOUDBASE_REGION=ap-shanghai
CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS=true
```

默认情况下，服务端会自动把它解析为：

- HTTP Access: `https://<envId>.<region>.app.tcloudbase.com`
- endpoint: `/runtime-config/document`

如果你的运行时配置读取入口已经固定，也可以直接提供：

```bash
CLOUDBASE_RUNTIME_CONFIG_URL=https://your-gateway.example.com/runtime-config/document
```

如果没有配置这些环境变量，当前品牌后台演示链路会继续使用仓库内的 skeleton/mock provider，不会阻塞本地开发。

当前已联调的 CloudBase 环境就是：

- `envId`: `prod-2gijgxup3e1a84b0`
- `region`: `ap-shanghai`
- `runtime-config-gateway`: `/runtime-config/document`

## 文档导航

- `docs/next-steps.md`: 当前基线后的推进顺序
- `docs/phase-status.md`: 当前 Phase 完成度与收口结论
- `docs/detailed-design-v1.md`: 当前详细设计基线
- `docs/technical-milestones.md`: 分阶段交付与里程碑
- `docs/wbs-v1.md`: 任务拆解基线

## 近期优先级

推荐继续沿着这条路径推进：

`Phase 1 收尾 -> 真实配置编辑落库 -> 品牌列表 / 模板授权 -> 消费者端正式接入`
