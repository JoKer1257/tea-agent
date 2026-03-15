const FIXTURES = {
  'mountain-mist': {
    brandId: 'brand_001',
    brandName: '山雾茶社',
    draftVersion: 7,
    slogan: '春山新芽，慢火出香',
    templateId: 'classic-landing'
  },
  'tidal-tea': {
    brandId: 'brand_002',
    brandName: '潮汐茶铺',
    draftVersion: 3,
    slogan: '海风入盏，焙火回甘',
    templateId: 'coastal-story'
  }
} as const

export const getPreviewBrandFixture = (fixtureId: keyof typeof FIXTURES) => FIXTURES[fixtureId]

export const createFixtureSelectorOptions = () => [
  {
    label: FIXTURES['mountain-mist'].brandName,
    value: 'mountain-mist'
  },
  {
    label: FIXTURES['tidal-tea'].brandName,
    value: 'tidal-tea'
  }
]
