import { describe, expect, it } from 'vitest'

import { createHttpRouteRegistry } from '../routeRegistry.js'

describe('http route registry', () => {
  it('binds event routes to collect handlers', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toEqual(
      expect.arrayContaining(['events.collect', 'events.collect-batch'])
    )

    expect(
      registry['events.collect']({
        body: {
          brand_id: 'brand_001',
          event: 'page_view',
          timestamp: '2026-03-15T10:00:00Z'
        },
        now: '2026-03-15T10:00:01Z',
        requestId: 'req_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      accepted: 1,
      requestId: 'req_1',
      status: 'accepted'
    })

    expect(
      registry['events.collect-batch']({
        body: {
          events: [
            {
              event: 'page_view',
              timestamp: '2026-03-15T10:00:00Z'
            },
            {
              event: 'quiz_start',
              timestamp: '2026-03-15T10:00:05Z'
            }
          ]
        },
        now: '2026-03-15T10:00:10Z',
        requestId: 'req_batch_1',
        tokenPayload: {
          actor_type: 'consumer',
          brand_id: 'brand_001',
          sub: 'usr_1'
        }
      })
    ).toEqual({
      accepted: 2,
      requestId: 'req_batch_1',
      status: 'accepted'
    })
  })

  it('binds runtime config preview requests to a stable preview response', () => {
    const registry = createHttpRouteRegistry()

    expect(Object.keys(registry)).toContain('runtime-config.get')

    expect(
      registry['runtime-config.get']({
        params: {
          brandId: 'brand_001'
        },
        query: {
          preview: true,
          version: 7
        },
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    ).toEqual({
      draftVersion: 7,
      runtimeConfig: {
        brand: {
          name: 'brand_001 示例品牌',
          slogan: '品牌预览骨架已连接'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#2f6b3f',
          '--brand-bg': '#f7f1e8'
        }
      },
      templateId: 'preview-brand_001'
    })
  })

  it('rejects preview requests when the brand member belongs to another brand', () => {
    const registry = createHttpRouteRegistry()

    try {
      registry['runtime-config.get']({
        params: {
          brandId: 'brand_002'
        },
        query: {
          preview: true,
          version: 7
        },
        tokenPayload: {
          actor_type: 'brand_member',
          brand_id: 'brand_001',
          role: 'brand_admin',
          sub: 'member_001'
        }
      })
    } catch (error) {
      expect(error).toMatchObject({
        code: 'preview_forbidden',
        hint: '请切换品牌身份或联系管理员开通预览权限',
        message: '当前账号没有预览该品牌配置的权限',
        status: 403
      })
    }
  })
})
