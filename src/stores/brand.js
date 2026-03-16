import { defineStore } from 'pinia'
import {
  createPublishedRuntimeConfigClient,
  createThemeVars
} from '../core/runtime-config/runtimeConfigLoader.js'
import {
  createRuntimeConfigRequest as createHttpRuntimeConfigRequest,
  createRuntimeConfigVersionsRequest,
  handleHttpRequest
} from '../../services/cloud-functions/src/http/index.js'
import { createCloudBaseRuntimeConfigGatewayClientFromEnv } from '../../services/cloud-functions/src/http/cloudbaseRuntimeConfigHttpClient.js'

export const createConsumerCloudBaseEnv = (env = {}) =>
  Object.fromEntries(
    Object.entries({
      CLOUDBASE_API_TOKEN: env.VITE_CLOUDBASE_API_TOKEN ?? env.CLOUDBASE_API_TOKEN,
      CLOUDBASE_ENV_ID: env.VITE_CLOUDBASE_ENV_ID ?? env.CLOUDBASE_ENV_ID,
      CLOUDBASE_GATEWAY_BASE_URL:
        env.VITE_CLOUDBASE_GATEWAY_BASE_URL ?? env.CLOUDBASE_GATEWAY_BASE_URL,
      CLOUDBASE_HTTP_ACCESS_BASE_URL:
        env.VITE_CLOUDBASE_HTTP_ACCESS_BASE_URL ?? env.CLOUDBASE_HTTP_ACCESS_BASE_URL,
      CLOUDBASE_REGION: env.VITE_CLOUDBASE_REGION ?? env.CLOUDBASE_REGION,
      CLOUDBASE_RUNTIME_CONFIG_ENDPOINT:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_ENDPOINT ?? env.CLOUDBASE_RUNTIME_CONFIG_ENDPOINT,
      CLOUDBASE_RUNTIME_CONFIG_TOKEN:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_TOKEN ?? env.CLOUDBASE_RUNTIME_CONFIG_TOKEN,
      CLOUDBASE_RUNTIME_CONFIG_URL:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_URL ?? env.CLOUDBASE_RUNTIME_CONFIG_URL,
      CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS:
        env.VITE_CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS ??
        env.CLOUDBASE_RUNTIME_CONFIG_USE_HTTP_ACCESS
    }).filter(([, value]) => value !== undefined && value !== '')
  )

const createRuntimeConfigDocumentEnvelope = ({ brandId, document = {}, version }) => ({
  data: {
    draftVersion: version,
    runtimeConfig:
      document.runtimeConfig ??
      document.runtime_config ?? {
        brand: {
          name: document.brandName ?? `${brandId} 品牌`,
          slogan: document.slogan ?? '请完善品牌标语'
        },
        modules: ['hero', 'product-grid', 'coupon-strip'],
        themeVars: {
          '--brand-accent': '#CA8A04',
          '--brand-bg': '#FAFAF9',
          '--brand-primary': '#1C1917'
        }
      },
    sourceMode: 'published',
    templateId:
      document.templateId ??
      document.template_id ??
      document.template?.id ??
      `published-${brandId}`
  },
  requestId: `req_runtime_${brandId}_v${version}`,
  routeId: 'runtime-config.get',
  success: true
})

export const createBrandRuntimeConfigRequestHandlers = ({
  env = createConsumerCloudBaseEnv(import.meta.env),
  fetchImpl,
  localHandleHttpRequest = handleHttpRequest,
  requestRuntimeConfig,
  requestRuntimeConfigVersions
} = {}) => {
  if (requestRuntimeConfig || requestRuntimeConfigVersions) {
    return {
      requestRuntimeConfig,
      requestRuntimeConfigVersions
    }
  }

  const liveGatewayClient = createCloudBaseRuntimeConfigGatewayClientFromEnv({
    env,
    fetchImpl
  })

  if (liveGatewayClient) {
    return {
      requestRuntimeConfig: async ({ params = {}, query = {} }) =>
        createRuntimeConfigDocumentEnvelope({
          brandId: params.brandId,
          document: await liveGatewayClient.getDocument({
            collection: 'brand_runtime_configs',
            documentId: `published_${params.brandId}_v${query.version}`,
            envId: env.CLOUDBASE_ENV_ID
          }),
          version: Number(query.version)
        }),
      requestRuntimeConfigVersions: async ({ params = {} }) => ({
        data: await liveGatewayClient.listVersions({
          brandId: params.brandId,
          envId: env.CLOUDBASE_ENV_ID
        }),
        requestId: `req_versions_${params.brandId}`,
        routeId: 'runtime-config.versions',
        success: true
      })
    }
  }

  return {
    requestRuntimeConfig: async ({ params = {}, query = {} }) =>
      localHandleHttpRequest({
        ...createHttpRuntimeConfigRequest({
          brandId: params.brandId,
          sourceMode: query.sourceMode ?? 'published',
          version: query.version
        }),
        requestId: `req_runtime_${params.brandId}_v${query.version}`
      }),
    requestRuntimeConfigVersions: async ({ params = {} }) =>
      localHandleHttpRequest({
        ...createRuntimeConfigVersionsRequest({
          brandId: params.brandId
        }),
        requestId: `req_versions_${params.brandId}`
      })
  }
}

export const useBrandStore = defineStore('brand', {
  state: () => ({
    brandId: null,
    isLoaded: false,
    // 品牌基础信息
    brand: {
      id: null,
      name: '',
      slug: '',
      slogan: '',
      logoUrl: '',
      heroImage: '',
      storyImages: [],
      theme: {
        primaryColor: '#1C1917',
        accentColor: '#CA8A04',
        bgColor: '#FAFAF9',
        templateId: 1
      },
      aiWelcome: '你好，我是您的专属品茶顾问',
      aiName: '茶小雅'
    },
    runtimeModules: [],
    // 当前品牌 SKU 列表
    skus: [],
    // 扫码解析出的当前 SKU
    currentSkuId: null,
    // 当前活跃的抽奖活动
    lotteryActivity: null
  }),

  getters: {
    currentSku: (state) => state.skus.find(s => s.id === state.currentSkuId) || state.skus[0] || null,
    brandCode: (state) => state.brand.slug || String(state.brandId || ''),
    config: (state) => {
      const productImages = state.skus
        .map((sku) => sku.coverUrl)
        .filter(Boolean)

      return {
        name: state.brand.name,
        slogan: state.brand.slogan,
        logoUrl: state.brand.logoUrl,
        heroImage: state.brand.heroImage,
        storyImages: state.brand.storyImages,
        productImages,
        modules: state.runtimeModules,
        aiName: state.brand.aiName,
        aiWelcome: state.brand.aiWelcome,
        themeConfig: {
          primaryColor: state.brand.theme.primaryColor,
          accentColor: state.brand.theme.accentColor,
          bgColor: state.brand.theme.bgColor,
          templateId: state.brand.theme.templateId
        }
      }
    },
    themeVars: (state) =>
      createThemeVars({
        accentColor: state.brand.theme.accentColor,
        bgColor: state.brand.theme.bgColor,
        primaryColor: state.brand.theme.primaryColor
      })
  },

  actions: {
    async _loadPublishedRuntimeConfig(brandId, options = {}) {
      const runtimeConfigClient =
        options.runtimeConfigClient ??
        createPublishedRuntimeConfigClient(
          createBrandRuntimeConfigRequestHandlers({
            env: options.env,
            fetchImpl: options.fetchImpl,
            requestRuntimeConfig: options.requestRuntimeConfig,
            requestRuntimeConfigVersions: options.requestRuntimeConfigVersions
          })
        )

      return runtimeConfigClient({
        brandId: String(brandId)
      })
    },

    // 扫码入口：解析 bid/sid/sn，记录扫码日志
    async scanQrCode(bid, sid, sn, options = {}) {
      const fetchImpl = options.fetchImpl ?? globalThis.fetch
      try {
        const res = await fetchImpl(`/api/v1/scan?bid=${bid}&sid=${sid}&sn=${sn}`)
        if (!res.ok) return false
        const data = await res.json()

        try {
          const runtimeState = await this._loadPublishedRuntimeConfig(String(bid), options)
          this._applyRuntimeConfigData(String(bid), runtimeState, data.skus)
        } catch {
          this._applyBrandData(String(bid), data.brand, data.skus)
        }
        this.currentSkuId = Number(sid)
        return true
      } catch {
        // 开发模式：使用 mock 数据
        if (import.meta.env.DEV) {
          this._applyMockData(bid, sid)
          return true
        }
        return false
      }
    },

    // 路由守卫使用：仅加载品牌基础数据（无扫码日志）
    async loadBrand(brandId, options = {}) {
      const fetchImpl = options.fetchImpl ?? globalThis.fetch
      try {
        const runtimeState = await this._loadPublishedRuntimeConfig(String(brandId), options)
        this._applyRuntimeConfigData(String(brandId), runtimeState)
        return true
      } catch {
        // published runtime-config unavailable, fall through to legacy REST
      }

      try {
        const res = await fetchImpl(`/api/v1/brands/${brandId}`)
        if (!res.ok) return false
        const data = await res.json()

        const skusRes = await fetchImpl(`/api/v1/brands/${brandId}/skus`)
        const skusData = skusRes.ok ? await skusRes.json() : { items: [] }

        this._applyBrandData(String(brandId), data, skusData.items || [])
        return true
      } catch {
        if (import.meta.env.DEV) {
          this._applyMockData(brandId, null)
          return true
        }
        return false
      }
    },

    _applyRuntimeConfigData(brandId, runtimeState, skus = []) {
      this.brandId = brandId
      this.isLoaded = true
      this.runtimeModules = runtimeState.modules ?? []
      this.brand = {
        id: Number(brandId) || brandId,
        name: runtimeState.brand?.name || '雅鉴',
        slug: brandId,
        slogan: runtimeState.brand?.slogan || '一叶知秋，雅遇茶缘',
        logoUrl: '',
        heroImage: '',
        storyImages: [],
        theme: {
          primaryColor: runtimeState.theme?.primaryColor || '#1C1917',
          accentColor: runtimeState.theme?.accentColor || '#CA8A04',
          bgColor: runtimeState.theme?.bgColor || '#FAFAF9',
          templateId: runtimeState.templateId || 1
        },
        aiWelcome: runtimeState.brand?.aiWelcome || '你好，我是您的专属品茶顾问',
        aiName: runtimeState.brand?.aiName || '茶小雅'
      }
      this.skus = (skus || []).map(s => ({
        id: s.id,
        name: s.name,
        category: s.category,
        coverUrl: s.cover_url || s.coverUrl || 'https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?auto=format&fit=crop&q=80&w=600',
        flavorTags: s.flavor_tags || s.flavorTags || [],
        brewParams: s.brew_params || s.brewParams || {},
        traceInfo: s.trace_info || s.traceInfo || {},
        aiDescription: s.ai_description || s.aiDescription || '',
        origin: s.origin || ''
      }))
    },

    _applyBrandData(brandId, brand, skus) {
      this.brandId = brandId
      this.isLoaded = true
      this.runtimeModules = ['hero', 'product-grid']
      this.brand = {
        id: brand.id,
        name: brand.name || '雅鉴',
        slug: brand.slug || 'demo',
        slogan: brand.slogan || '一叶知秋，雅遇茶缘',
        logoUrl: brand.logo_url || '',
        heroImage: brand.hero_image || 'https://images.unsplash.com/photo-1576092762791-dd9e2220c4af?auto=format&fit=crop&q=80&w=800&h=1000',
        storyImages: brand.story_images || [],
        theme: {
          primaryColor: brand.theme_config?.primary_color || '#1C1917',
          accentColor: brand.theme_config?.accent_color || '#CA8A04',
          bgColor: brand.theme_config?.bg_color || '#FAFAF9',
          templateId: brand.theme_config?.template_id || 1
        },
        aiWelcome: brand.ai_welcome || '你好，我是您的专属品茶顾问',
        aiName: brand.ai_name || '茶小雅'
      }
      this.skus = (skus || []).map(s => ({
        id: s.id,
        name: s.name,
        category: s.category,
        coverUrl: s.cover_url || 'https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?auto=format&fit=crop&q=80&w=600',
        flavorTags: s.flavor_tags || [],
        brewParams: s.brew_params || {},
        traceInfo: s.trace_info || {},
        aiDescription: s.ai_description || '',
        origin: s.origin || ''
      }))
    },

    _applyMockData(brandId, skuId) {
      this._applyBrandData(
        String(brandId),
        {
          id: Number(brandId),
          name: '雅鉴',
          slug: 'yajian',
          slogan: '一叶知秋，雅遇茶缘',
          hero_image: 'https://images.unsplash.com/photo-1576092762791-dd9e2220c4af?auto=format&fit=crop&q=80&w=800&h=1000',
          story_images: [
            'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&q=80&w=600',
            'https://images.unsplash.com/photo-1610404419080-333e3ebdc896?auto=format&fit=crop&q=80&w=600'
          ],
          theme_config: { primary_color: '#1C1917', accent_color: '#CA8A04', bg_color: '#FAFAF9', template_id: 1 },
          ai_welcome: '您好，我是茶小雅，请问有什么可以为您效劳？',
          ai_name: '茶小雅'
        },
        [
          {
            id: 1, name: '凝霭 · 高山云雾', category: 'oolong',
            cover_url: 'https://images.unsplash.com/photo-1563822249548-9a72b6353cd1?auto=format&fit=crop&q=80&w=600',
            flavor_tags: ['清幽', '回甘', '花香'], origin: '武夷山',
            brew_params: { water_temp: 95, time_sec: 45, ratio: '1:15', steps: ['温杯', '投茶', '悬壶高冲', '出汤'] },
            trace_info: { batch_no: 'YJ2024001', farm_name: '云雾山茶园', inspect_url: '' },
            ai_description: '采自海拔1800米云雾高山，手工炭焙十二道工序。'
          },
          {
            id: 2, name: '岩骨 · 肉桂正岩', category: 'oolong',
            cover_url: 'https://images.unsplash.com/photo-1571407335606-5386dfd5ba2c?auto=format&fit=crop&q=80&w=600',
            flavor_tags: ['岩韵', '辛香', '醇厚'], origin: '武夷岩茶核心区',
            brew_params: { water_temp: 100, time_sec: 30, ratio: '1:12', steps: ['温杯', '投茶', '快速出汤', '循序加时'] },
            trace_info: { batch_no: 'YJ2024002', farm_name: '正岩茶园', inspect_url: '' },
            ai_description: '产自三坑两涧核心区，岩骨花香，久泡不苦。'
          }
        ]
      )
      if (skuId) this.currentSkuId = Number(skuId)
    },

    setCurrentSku(skuId) {
      this.currentSkuId = Number(skuId)
    }
  }
})
