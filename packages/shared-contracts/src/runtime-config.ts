export const RUNTIME_CONFIG_STATUSES = ['draft', 'published', 'archived'] as const

export type RuntimeConfigStatus = (typeof RUNTIME_CONFIG_STATUSES)[number]

export interface RuntimeConfigEnvelopeInput {
  brandId: string
  status: RuntimeConfigStatus
  templateId: string
  version: number
}

export const createRuntimeConfigEnvelope = ({
  brandId,
  status,
  templateId,
  version
}: RuntimeConfigEnvelopeInput) => ({
  brandId,
  status,
  templateId,
  version
})
