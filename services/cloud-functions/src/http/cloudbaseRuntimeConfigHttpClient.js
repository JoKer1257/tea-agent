export const createCloudBaseRuntimeConfigHttpRequest = ({
  collection,
  documentId,
  envId,
  token,
  url
}) => ({
  init: {
    body: JSON.stringify({
      collection,
      documentId,
      envId
    }),
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      'Content-Type': 'application/json'
    },
    method: 'POST'
  },
  url
})

export const normalizeCloudBaseRuntimeConfigHttpResponse = (payload = {}) => {
  if (payload.success === false && payload.error?.code === 'runtime_config_not_found') {
    return null
  }

  return payload.data?.document ?? payload.document ?? payload.data ?? payload
}

export const createCloudBaseRuntimeConfigHttpClient =
  ({
    fetchImpl = globalThis.fetch,
    token,
    url
  }) =>
  async ({ collection, documentId, envId }) => {
    const request = createCloudBaseRuntimeConfigHttpRequest({
      collection,
      documentId,
      envId,
      token,
      url
    })
    const response = await fetchImpl(request.url, request.init)
    const payload = await response.json()

    return normalizeCloudBaseRuntimeConfigHttpResponse(payload)
  }

export const createCloudBaseRuntimeConfigHttpClientFromEnv = ({
  env = process.env,
  fetchImpl
} = {}) => {
  if (
    !env.CLOUDBASE_ENV_ID ||
    !env.CLOUDBASE_RUNTIME_CONFIG_URL ||
    !env.CLOUDBASE_RUNTIME_CONFIG_TOKEN
  ) {
    return null
  }

  return createCloudBaseRuntimeConfigHttpClient({
    fetchImpl,
    token: env.CLOUDBASE_RUNTIME_CONFIG_TOKEN,
    url: env.CLOUDBASE_RUNTIME_CONFIG_URL
  })
}
