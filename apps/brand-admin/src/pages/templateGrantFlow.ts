import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'

export const loadTemplateGrants = async ({ brandId = 'brand_001' } = {}) => {
  const envelope = await handleHttpRequest({
    query: {
      brandId
    },
    requestId: `req_template_grants_${brandId}`,
    routeId: 'template-grants.list'
  })

  return envelope.data
}

export const updateTemplateGrantStatus = async ({
  brandId = 'brand_001',
  status,
  templateId
} = {}) => {
  const envelope = await handleHttpRequest({
    body: {
      brand_id: brandId,
      status,
      templateId
    },
    requestId: `req_template_grants_update_${brandId}_${templateId}`,
    routeId: 'template-grants.update-status'
  })

  return envelope.data
}
