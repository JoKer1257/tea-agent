import { createWeChatAuthFlowResult } from './authWechatFlow.js'
import { createDefaultAdminActivityRepository } from './adminActivityRepository.js'
import { createDefaultBrandCatalogRepository } from './brandCatalogRepository.js'
import { createDefaultEventsRepository } from './eventsRepository.js'
import { createDefaultBrandMetricsRepository } from './brandMetricsRepository.js'
import { createDefaultBrandMetricsRollupRepository } from './brandMetricsRollupRepository.js'
import { createDefaultBrandMetricsTimeseriesRepository } from './brandMetricsTimeseriesRepository.js'
import {
  assertTemplateGrantActive,
  createDefaultTemplateGrantRepository
} from './templateGrantRepository.js'
import {
  assertRuntimeConfigPublishReady,
  evaluateRuntimeConfigPreflight
} from './runtimeConfigPreflight.js'
import { assertBrandPreviewAccess } from '../../../../src/core/auth/previewAccess.js'
import { createPreviewRuntimeConfigProvider } from './runtimeConfigProvider.js'
import { createDefaultRuntimeConfigRepository } from './runtimeConfigRepository.js'

const createHealthCheckHandler = () => ({ requestId }) => ({
  ok: true,
  requestId,
  status: 'ok'
})

const createCollectEndpoint =
  ({ eventsRepository }) =>
  ({ body, now, requestId, tokenPayload }) =>
    eventsRepository.collectEvent({
      body,
      now,
      requestId,
      tokenPayload
    })

const createCollectBatchEndpoint =
  ({ eventsRepository }) =>
  ({ body, now, requestId, tokenPayload }) =>
    eventsRepository.collectBatch({
      body,
      now,
      requestId,
      tokenPayload
    })

const createBrandsListHandler =
  ({ brandCatalogRepository }) =>
  () =>
    brandCatalogRepository.listBrands()

const createBrandUpdateStatusHandler =
  ({ brandCatalogRepository }) =>
  ({ body = {} }) =>
    brandCatalogRepository.updateBrandStatus({
      brandId: body.brand_id,
      status: body.status
    })

const createBrandOverviewMetricsHandler =
  ({ brandMetricsRepository }) =>
  ({ query = {} }) =>
    brandMetricsRepository.getBrandOverview({
      brandId: query.brandId
    })

const createBrandTimeseriesMetricsHandler =
  ({ brandMetricsTimeseriesRepository }) =>
  ({ query = {} }) =>
    brandMetricsTimeseriesRepository.getBrandTimeseries({
      brandId: query.brandId,
      granularity: query.granularity,
      limit: Number(query.limit ?? 6)
    })

const createBrandDailyRollupsHandler =
  ({ brandMetricsRollupRepository }) =>
  ({ query = {} }) =>
    brandMetricsRollupRepository.getBrandDailyRollups({
      brandId: query.brandId,
      limit: Number(query.limit ?? 7)
    })

const createPlatformOverviewHandler =
  ({ brandMetricsRollupRepository }) =>
  () =>
    brandMetricsRollupRepository.getPlatformOverview()

const createRollupSchedulerStatusHandler =
  ({ brandMetricsRollupRepository }) =>
  ({ query = {} } = {}) =>
    brandMetricsRollupRepository.getRollupSchedulerStatus({
      collection: query.eventsCollection ?? 'events_raw',
      now: query.now,
      runCollection: query.runCollection ?? 'analytics_rollup_runs_phase1',
      scheduledHour: Number(query.scheduledHour ?? 2)
    })

const createRollupHistoryHandler =
  ({ brandMetricsRollupRepository }) =>
  ({ query = {} } = {}) =>
    brandMetricsRollupRepository.listRollupHistory({
      brandId: query.brandId,
      limit: Number(query.limit ?? 10)
    })

const createRollupRunHandler =
  ({ brandMetricsRollupRepository }) =>
  ({ query = {} } = {}) =>
    brandMetricsRollupRepository.runDailyRollups({
      brandId: query.brandId,
      collection: query.eventsCollection ?? 'events_raw',
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
      forceRebuild: query.forceRebuild,
      now: query.now,
      runCollection: query.runCollection ?? 'analytics_rollup_runs_phase1'
    })

const createAdminActivityListHandler =
  ({ adminActivityRepository }) =>
  ({ query = {} }) =>
    adminActivityRepository.listAdminActivities({
      brandId: query.brandId
    })

const createTemplateGrantListHandler =
  ({ templateGrantRepository }) =>
  ({ query = {} }) =>
    templateGrantRepository.listTemplateGrants({
      brandId: query.brandId
    })

const createTemplateGrantUpdateStatusHandler =
  ({ templateGrantRepository }) =>
  ({ body = {} }) =>
    templateGrantRepository.updateTemplateGrantStatus({
      brandId: body.brand_id,
      status: body.status,
      templateId: body.templateId
    })

const createAuthWechatLoginHandler = () => ({
  body,
  exchangedIdentity,
  identityStore,
  issuedToken
}) =>
  createWeChatAuthFlowResult({
    brandId: body.brand_id,
    code: body.code,
    exchangedIdentity,
    identityStore,
    issuedToken
  })

const createRuntimeConfigHandler =
  ({ loadPreviewRuntimeConfig }) =>
  async ({ params = {}, query = {}, tokenPayload = {} }) => {
    const brandId = params.brandId ?? 'brand_unknown'
    const draftVersion = Number(query.version ?? 1)
    const sourceMode = query.sourceMode ?? (query.preview ? 'draft' : 'published')

    if (query.preview) {
      assertBrandPreviewAccess({
        actorType: tokenPayload.actor_type,
        requestedBrandId: brandId,
      tokenBrandId: tokenPayload.brand_id
    })
    }

    const response = await loadPreviewRuntimeConfig({
      brandId,
      draftVersion,
      preview: Boolean(query.preview),
      sourceMode
    })

    return {
      ...response,
      providerMeta: response.providerMeta
        ? {
            ...response.providerMeta,
            sourceMode: response.providerMeta.sourceMode ?? sourceMode
          }
        : undefined,
      sourceMode: response.sourceMode ?? sourceMode
    }
  }

const createRuntimeConfigVersionsHandler =
  ({ repository }) =>
  ({ params = {} }) => {
    const brandId = params.brandId ?? 'brand_unknown'
    return repository.listVersions({ brandId })
  }

const createRuntimeConfigPreflightHandler =
  ({ templateGrantRepository }) =>
  ({ body = {} }) =>
    evaluateRuntimeConfigPreflight({
      brandId: body.brand_id ?? 'brand_unknown',
      runtimeConfig: body.runtimeConfig,
      templateGrantRepository,
      templateId: body.templateId
    })

const createRuntimeConfigSaveDraftHandler =
  ({ repository, templateGrantRepository }) =>
  ({ body = {} }) => {
    const brandId = body.brand_id ?? 'brand_unknown'
    const version = Number(body.version ?? 1)

    assertTemplateGrantActive({
      brandId,
      templateGrantRepository,
      templateId: body.templateId
    })

    const document = repository.saveDraft({
      brandId,
      runtimeConfig: body.runtimeConfig,
      templateId: body.templateId,
      version
    })

    return {
      draftVersion: document.version,
      providerMeta: {
        documentId: document.documentId,
        provider: 'runtime-config-repository',
        sourceMode: 'draft'
      },
      saved: true,
      templateId: document.templateId
    }
  }

const createRuntimeConfigPublishHandler =
  ({ repository, templateGrantRepository }) =>
  ({ body = {} }) => {
    const brandId = body.brand_id ?? 'brand_unknown'
    const version = Number(body.version ?? 1)
    const draftDocument = repository.getDocument({
      brandId,
      sourceMode: 'draft',
      version
    })

    if (!draftDocument) {
      throw {
        code: 'runtime_config_not_found',
        hint: '请先保存对应版本的草稿配置',
        message: '未找到可发布的草稿配置',
        status: 404
      }
    }

    assertTemplateGrantActive({
      brandId,
      templateGrantRepository,
      templateId: draftDocument?.templateId
    })

    assertRuntimeConfigPublishReady({
      brandId,
      runtimeConfig: draftDocument?.runtimeConfig,
      templateGrantRepository,
      templateId: draftDocument?.templateId
    })

    const document = repository.publishDraft({
      brandId,
      version
    })

    return {
      providerMeta: {
        documentId: document.documentId,
        provider: 'runtime-config-repository',
        sourceMode: 'published'
      },
      publishedVersion: document.version,
      published: true,
      templateId: document.templateId
    }
  }

const createRuntimeConfigRollbackHandler =
  ({ repository, templateGrantRepository }) =>
  ({ body = {} }) => {
    const brandId = body.brand_id ?? 'brand_unknown'
    const version = Number(body.version ?? 1)
    const publishedDocument = repository.getDocument({
      brandId,
      sourceMode: 'published',
      version
    })

    if (!publishedDocument) {
      throw {
        code: 'runtime_config_not_found',
        hint: '请先确认目标发布版本存在',
        message: '未找到可回滚的发布配置',
        status: 404
      }
    }

    assertTemplateGrantActive({
      brandId,
      templateGrantRepository,
      templateId: publishedDocument.templateId
    })

    const document = repository.rollbackPublished({
      brandId,
      version
    })

    return {
      providerMeta: {
        documentId: document.documentId,
        provider: 'runtime-config-repository',
        sourceMode: 'published'
      },
      published: true,
      publishedVersion: document.version,
      rolledBackFromVersion: version,
      templateId: document.templateId
    }
  }

export const createHttpRouteRegistry = ({
  adminActivityRepository = createDefaultAdminActivityRepository({
    brandCatalogRepository: createDefaultBrandCatalogRepository(),
    runtimeConfigRepository: createDefaultRuntimeConfigRepository(),
    templateGrantRepository: createDefaultTemplateGrantRepository()
  }),
  brandCatalogRepository = createDefaultBrandCatalogRepository(),
  eventsRepository = createDefaultEventsRepository(),
  brandMetricsRepository = createDefaultBrandMetricsRepository(),
  brandMetricsRollupRepository = createDefaultBrandMetricsRollupRepository(),
  brandMetricsTimeseriesRepository = createDefaultBrandMetricsTimeseriesRepository(),
  repository = createDefaultRuntimeConfigRepository(),
  templateGrantRepository = createDefaultTemplateGrantRepository(),
  loadPreviewRuntimeConfig = createPreviewRuntimeConfigProvider({
    repository
  })
} = {}) => ({
  'health.check': createHealthCheckHandler(),
  'auth.wechat.login': createAuthWechatLoginHandler(),
  'admin-activity.list': createAdminActivityListHandler({
    adminActivityRepository
  }),
  'analytics.brand-overview': createBrandOverviewMetricsHandler({
    brandMetricsRepository
  }),
  'analytics.rollup-run': createRollupRunHandler({
    brandMetricsRollupRepository
  }),
  'analytics.rollup-history': createRollupHistoryHandler({
    brandMetricsRollupRepository
  }),
  'analytics.brand-daily-rollups': createBrandDailyRollupsHandler({
    brandMetricsRollupRepository
  }),
  'analytics.platform-overview': createPlatformOverviewHandler({
    brandMetricsRollupRepository
  }),
  'analytics.rollup-status': createRollupSchedulerStatusHandler({
    brandMetricsRollupRepository
  }),
  'analytics.brand-timeseries': createBrandTimeseriesMetricsHandler({
    brandMetricsTimeseriesRepository
  }),
  'brands.list': createBrandsListHandler({
    brandCatalogRepository
  }),
  'brands.update-status': createBrandUpdateStatusHandler({
    brandCatalogRepository
  }),
  'template-grants.list': createTemplateGrantListHandler({
    templateGrantRepository
  }),
  'template-grants.update-status': createTemplateGrantUpdateStatusHandler({
    templateGrantRepository
  }),
  'runtime-config.get': createRuntimeConfigHandler({
    loadPreviewRuntimeConfig
  }),
  'runtime-config.preflight': createRuntimeConfigPreflightHandler({
    templateGrantRepository
  }),
  'runtime-config.publish': createRuntimeConfigPublishHandler({
    repository,
    templateGrantRepository
  }),
  'runtime-config.rollback': createRuntimeConfigRollbackHandler({
    repository,
    templateGrantRepository
  }),
  'runtime-config.save-draft': createRuntimeConfigSaveDraftHandler({
    repository,
    templateGrantRepository
  }),
  'runtime-config.versions': createRuntimeConfigVersionsHandler({
    repository
  }),
  'events.collect': createCollectEndpoint({
    eventsRepository
  }),
  'events.collect-batch': createCollectBatchEndpoint({
    eventsRepository
  })
})
