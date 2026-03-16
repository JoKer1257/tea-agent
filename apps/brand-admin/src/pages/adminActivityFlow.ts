import { createAdminActivityLog } from './adminDemoSummary'

export const loadAdminActivityLog = ({
  brandId,
  createActivityLog = createAdminActivityLog
}: {
  brandId?: string
  createActivityLog?: typeof createAdminActivityLog
} = {}) => {
  const items = createActivityLog()

  return {
    brandId,
    items: brandId ? items.filter((item) => item.brandId === brandId) : items
  }
}
