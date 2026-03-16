export const DEFAULT_CLOUDBASE_GATEWAY_BASE_URL_SUFFIX = '.api.tcloudbasegateway.com'
export const DEFAULT_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT = '/runtime-config/document'

export const normalizeCloudBaseEndpoint = (
  endpoint = DEFAULT_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT
) => {
  if (!endpoint) {
    return DEFAULT_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT
  }

  return endpoint.startsWith('/') ? endpoint : `/${endpoint}`
}

export const createCloudBaseGatewayBaseUrl = ({
  envId,
  gatewayBaseUrl
} = {}) => {
  if (gatewayBaseUrl) {
    return gatewayBaseUrl.replace(/\/+$/, '')
  }

  if (!envId) {
    return null
  }

  return `https://${envId}${DEFAULT_CLOUDBASE_GATEWAY_BASE_URL_SUFFIX}`
}

export const resolveCloudBaseRuntimeConfigUrlFromEnv = ({
  env = process.env
} = {}) => {
  if (env.CLOUDBASE_RUNTIME_CONFIG_URL) {
    return env.CLOUDBASE_RUNTIME_CONFIG_URL
  }

  const baseUrl = createCloudBaseGatewayBaseUrl({
    envId: env.CLOUDBASE_ENV_ID,
    gatewayBaseUrl: env.CLOUDBASE_GATEWAY_BASE_URL
  })

  if (!baseUrl) {
    return null
  }

  return `${baseUrl}${normalizeCloudBaseEndpoint(
    env.CLOUDBASE_RUNTIME_CONFIG_ENDPOINT
  )}`
}

export const resolveCloudBaseRuntimeConfigTokenFromEnv = ({
  env = process.env
} = {}) => env.CLOUDBASE_RUNTIME_CONFIG_TOKEN ?? env.CLOUDBASE_API_TOKEN ?? null
