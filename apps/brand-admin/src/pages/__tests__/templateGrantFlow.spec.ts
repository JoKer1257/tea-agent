import { describe, expect, it, vi } from 'vitest'

import {
  createTemplateGrantCloudBaseEnv,
  createTemplateGrantRequestHandlers,
  loadTemplateGrants,
  updateTemplateGrantStatus
} from '../templateGrantFlow'

describe('template grant flow', () => {
  it('normalizes CloudBase env variables for live template grant requests', () => {
    expect(
      createTemplateGrantCloudBaseEnv({
        VITE_CLOUDBASE_ENV_ID: 'env_demo',
        VITE_CLOUDBASE_TEMPLATE_GRANT_COLLECTION: 'brand_template_grants_live',
        VITE_CLOUDBASE_RUNTIME_CONFIG_URL: 'https://example.com/runtime-config/document'
      })
    ).toEqual({
      CLOUDBASE_ENV_ID: 'env_demo',
      CLOUDBASE_TEMPLATE_GRANT_COLLECTION: 'brand_template_grants_live',
      CLOUDBASE_RUNTIME_CONFIG_URL: 'https://example.com/runtime-config/document'
    })
  })

  it('prefers injected live handlers when loading template grants', async () => {
    const requestTemplateGrants = vi.fn(async () => ({
      brandId: 'brand_001',
      grants: [
        {
          status: 'active',
          templateId: 'classic-landing',
          templateName: '经典品牌主页'
        }
      ],
      total: 1
    }))

    const handlers = createTemplateGrantRequestHandlers({
      requestTemplateGrantStatusUpdate: vi.fn(),
      requestTemplateGrants
    })

    await expect(handlers.requestTemplateGrants({ brandId: 'brand_001' })).resolves.toEqual({
      brandId: 'brand_001',
      grants: [
        {
          status: 'active',
          templateId: 'classic-landing',
          templateName: '经典品牌主页'
        }
      ],
      total: 1
    })
  })

  it('loads and updates template grants through the shared flow contract', async () => {
    const requestTemplateGrants = vi.fn(async () => ({
      brandId: 'brand_002',
      grants: [
        {
          status: 'active',
          templateId: 'coastal-story',
          templateName: '海岸叙事模板'
        }
      ],
      total: 1
    }))
    const requestTemplateGrantStatusUpdate = vi.fn(async () => ({
      brandId: 'brand_002',
      grant: {
        status: 'revoked',
        templateId: 'coastal-story',
        templateName: '海岸叙事模板'
      },
      updated: true
    }))

    await expect(
      loadTemplateGrants({
        brandId: 'brand_002',
        requestTemplateGrants
      })
    ).resolves.toEqual({
      brandId: 'brand_002',
      grants: [
        {
          status: 'active',
          templateId: 'coastal-story',
          templateName: '海岸叙事模板'
        }
      ],
      total: 1
    })

    await expect(
      updateTemplateGrantStatus({
        brandId: 'brand_002',
        requestTemplateGrantStatusUpdate,
        status: 'revoked',
        templateId: 'coastal-story'
      })
    ).resolves.toEqual({
      brandId: 'brand_002',
      grant: {
        status: 'revoked',
        templateId: 'coastal-story',
        templateName: '海岸叙事模板'
      },
      updated: true
    })
  })
})
