# cloud-functions

CloudBase 云函数工程入口预留位。

## Published runtime-config 联调

`services/cloud-functions/src/http/runtime-config.get` 当前已经支持两条 published-mode 读取路径：

- 未配置环境变量：走仓库内的 CloudBase adapter skeleton/mock provider
- 已配置环境变量：走真实的 HTTP 读取 client

启用真实读取时，优先读取：

- `CLOUDBASE_RUNTIME_CONFIG_URL`
- `CLOUDBASE_RUNTIME_CONFIG_TOKEN`

如果没有显式 URL，系统会自动使用：

- `CLOUDBASE_ENV_ID`
- `CLOUDBASE_GATEWAY_BASE_URL`（可选）
- `CLOUDBASE_RUNTIME_CONFIG_ENDPOINT`（可选，默认 `/runtime-config/document`）

如果没有专用 token，会回退到：

- `CLOUDBASE_API_TOKEN`
