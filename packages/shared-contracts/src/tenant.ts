export const TENANT_SCOPES = ['brand', 'platform'] as const

export type TenantScope = (typeof TENANT_SCOPES)[number]

export interface TenantContextInput {
  brandId?: string
}

export const createTenantContext = ({ brandId }: TenantContextInput) => ({
  brandId,
  scope: (brandId ? 'brand' : 'platform') as TenantScope
})
