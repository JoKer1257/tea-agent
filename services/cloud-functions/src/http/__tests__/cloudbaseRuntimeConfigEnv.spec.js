import { describe, expect, it } from 'vitest'

import {
  createCloudBaseHttpAccessBaseUrl,
  createCloudBaseGatewayBaseUrl,
  DEFAULT_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT,
  normalizeCloudBaseEndpoint,
  resolveCloudBaseRuntimeConfigTokenFromEnv,
  resolveCloudBaseRuntimeConfigUrlFromEnv
} from '../cloudbaseRuntimeConfigEnv.js'

describe('cloudbase runtime config env helpers', () => {
  it('normalizes runtime config endpoints into absolute path segments', () => {
    expect(normalizeCloudBaseEndpoint()).toBe(DEFAULT_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT)
    expect(normalizeCloudBaseEndpoint('runtime-config/document')).toBe(
      '/runtime-config/document'
    )
    expect(normalizeCloudBaseEndpoint('/runtime-config/document')).toBe(
      '/runtime-config/document'
    )
  })

  it('derives a default gateway base url from the env id', () => {
    expect(
      createCloudBaseGatewayBaseUrl({
        envId: 'cloud1-demo'
      })
    ).toBe('https://cloud1-demo.api.tcloudbasegateway.com')

    expect(
      createCloudBaseGatewayBaseUrl({
        gatewayBaseUrl: 'https://gateway.example.com/'
      })
    ).toBe('https://gateway.example.com')

    expect(
      createCloudBaseHttpAccessBaseUrl({
        envId: 'prod-2gijgxup3e1a84b0',
        region: 'ap-shanghai'
      })
    ).toBe('https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com')
  })

  it('prefers explicit runtime config urls and otherwise derives them from env', () => {
    expect(
      resolveCloudBaseRuntimeConfigUrlFromEnv({
        env: {
          CLOUDBASE_RUNTIME_CONFIG_URL: 'https://api.example.com/runtime-config/document',
          CLOUDBASE_ENV_ID: 'cloud1-demo'
        }
      })
    ).toBe('https://api.example.com/runtime-config/document')

    expect(
      resolveCloudBaseRuntimeConfigUrlFromEnv({
        env: {
          CLOUDBASE_ENV_ID: 'cloud1-demo'
        }
      })
    ).toBe('https://cloud1-demo.api.tcloudbasegateway.com/runtime-config/document')

    expect(
      resolveCloudBaseRuntimeConfigUrlFromEnv({
        env: {
          CLOUDBASE_ENV_ID: 'cloud1-demo',
          CLOUDBASE_GATEWAY_BASE_URL: 'https://gateway.example.com/',
          CLOUDBASE_RUNTIME_CONFIG_ENDPOINT: 'preview/runtime-config'
        }
      })
    ).toBe('https://gateway.example.com/preview/runtime-config')

    expect(
      resolveCloudBaseRuntimeConfigUrlFromEnv({
        env: {
          CLOUDBASE_ENV_ID: 'prod-2gijgxup3e1a84b0',
          CLOUDBASE_REGION: 'ap-shanghai',
          CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
        }
      })
    ).toBe('https://prod-2gijgxup3e1a84b0.ap-shanghai.app.tcloudbase.com/runtime-config/document')

    expect(
      resolveCloudBaseRuntimeConfigUrlFromEnv({
        env: {}
      })
    ).toBeNull()
  })

  it('falls back to a generic api token when a dedicated runtime token is missing', () => {
    expect(
      resolveCloudBaseRuntimeConfigTokenFromEnv({
        env: {
          CLOUDBASE_RUNTIME_CONFIG_TOKEN: 'runtime_token'
        }
      })
    ).toBe('runtime_token')

    expect(
      resolveCloudBaseRuntimeConfigTokenFromEnv({
        env: {
          CLOUDBASE_API_TOKEN: 'api_token'
        }
      })
    ).toBe('api_token')

    expect(
      resolveCloudBaseRuntimeConfigTokenFromEnv({
        env: {
          CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS: 'true'
        }
      })
    ).toBeNull()

    expect(resolveCloudBaseRuntimeConfigTokenFromEnv({ env: {} })).toBeNull()
  })
})
