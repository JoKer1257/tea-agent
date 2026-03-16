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
