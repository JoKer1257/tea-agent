# HTTP Skeleton

Phase 0 Cloud Functions HTTP skeleton 当前预留：

- `health.check`
- `auth.token.introspect`
- `runtime-config.get`
- `events.collect`
- `events.collect-batch`

## `runtime-config.get`

`runtime-config.get` 当前已经支持 published-mode 的 HTTP adapter 接线。

环境变量约定：

- `CLOUDBASE_ENV_ID`: CloudBase 环境 ID
- `CLOUDBASE_RUNTIME_CONFIG_TOKEN`: runtime-config 专用读取 token
- `CLOUDBASE_API_TOKEN`: 通用 API token，作为上面 token 的回退
- `CLOUDBASE_RUNTIME_CONFIG_URL`: 显式指定完整读取 URL
- `CLOUDBASE_GATEWAY_BASE_URL`: 可选，自定义 gateway base URL
- `CLOUDBASE_RUNTIME_CONFIG_ENDPOINT`: 可选，自定义 endpoint，默认 `/runtime-config/document`

解析顺序：

1. 如果存在 `CLOUDBASE_RUNTIME_CONFIG_URL`，直接使用
2. 否则使用 `CLOUDBASE_ENV_ID` 和可选的 gateway/endpoint 自动拼出 URL
3. 如果既没有完整 URL，也无法从 `envId` 推导，则保留 skeleton/mock provider 路径
