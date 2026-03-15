export const createRequestContext = ({ requestId, routeId, tokenPayload = {} }) => ({
  actorType: tokenPayload.actor_type,
  brandId: tokenPayload.brand_id,
  requestId,
  routeId,
  subject: tokenPayload.sub
})
