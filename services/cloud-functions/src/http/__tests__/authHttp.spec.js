import { describe, expect, it } from 'vitest'

import {
  createCustomLoginTicketRequest,
  createNodeSdkInitConfig,
  extractCallerIdentity,
  normalizeEndUserInfo
} from '../auth.js'

describe('cloudbase auth http wiring', () => {
  it('creates the expected CloudBase node sdk init config', () => {
    expect(
      createNodeSdkInitConfig({
        credentialsPath: '/secure/tcb_custom_login.json',
        env: 'env-001'
      })
    ).toEqual({
      credentialsPath: '/secure/tcb_custom_login.json',
      env: 'env-001'
    })
  })

  it('extracts caller identity from CloudBase auth.getUserInfo()', () => {
    expect(
      extractCallerIdentity({
        customUserId: 'custom_1',
        openId: 'openid_1',
        uid: 'uid_1'
      })
    ).toEqual({
      customUserId: 'custom_1',
      openId: 'openid_1',
      uid: 'uid_1'
    })
  })

  it('builds custom login ticket request payloads and normalizes user info', () => {
    expect(
      createCustomLoginTicketRequest({
        customUserId: 'custom_1',
        expireMs: 86400000,
        refreshMs: 3600000
      })
    ).toEqual({
      customUserId: 'custom_1',
      options: {
        expire: 86400000,
        refresh: 3600000
      }
    })

    expect(
      normalizeEndUserInfo({
        customUserId: 'custom_1',
        uid: 'uid_1',
        username: 'tea-admin'
      })
    ).toEqual({
      customUserId: 'custom_1',
      uid: 'uid_1',
      username: 'tea-admin'
    })
  })
})
