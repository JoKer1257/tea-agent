import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'

export const loadBrandCatalog = async () => {
  const envelope = await handleHttpRequest({
    requestId: 'req_brand_catalog_demo',
    routeId: 'brands.list'
  })

  return envelope.data
}
