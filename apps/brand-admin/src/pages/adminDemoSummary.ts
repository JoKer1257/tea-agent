export const createBrandAdminDemoLinks = () => [
  {
    badge: '可演示',
    badgeTestId: 'brand-admin-demo-preview-badge',
    description: '查看运行时配置如何映射成品牌化预览页面。',
    href: '#/admin/brand/preview-demo',
    phase: 'Phase 0 当前可直接走查',
    testId: 'brand-admin-demo-preview-link',
    title: '品牌预览 Demo'
  },
  {
    badge: '占位',
    badgeTestId: 'brand-admin-demo-config-badge',
    description: '进入当前配置页占位路由，后续替换成真实配置表单。',
    href: '#/admin/brand/config',
    phase: 'Phase 0 预留实现位',
    testId: 'brand-admin-demo-config-link',
    title: '配置页占位'
  },
  {
    badge: '占位',
    badgeTestId: 'brand-admin-demo-templates-badge',
    description: '进入模板管理占位路由，后续接入授权与版本发布能力。',
    href: '#/admin/brand/templates',
    phase: 'Phase 0 预留实现位',
    testId: 'brand-admin-demo-templates-link',
    title: '模板页占位'
  }
]

export const createAdminDemoSummary = (demoLinks) => ({
  demoCount: demoLinks.filter((link) => link.badge === '可演示').length,
  placeholderCount: demoLinks.filter((link) => link.badge === '占位').length,
  totalCount: demoLinks.length
})
