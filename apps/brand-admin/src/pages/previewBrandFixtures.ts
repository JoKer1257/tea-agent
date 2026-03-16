const FIXTURES = {
  'mountain-mist': {
    brandId: 'brand_001',
    brandName: '山雾茶社',
    draftVersion: 7,
    aiName: '山雾茶灵',
    aiWelcome: '欢迎来到山雾茶社，先告诉我你今天想喝得清一点还是醇一点。',
    slogan: '春山新芽，慢火出香',
    templateId: 'classic-landing'
  },
  'tidal-tea': {
    brandId: 'brand_002',
    brandName: '潮汐茶铺',
    draftVersion: 3,
    aiName: '潮汐茶灵',
    aiWelcome: '先闻海风，再看茶汤。告诉我你更喜欢焙香还是清鲜。',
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
