import {
  buildMockPreviewRuntimeConfig,
  createRuntimeConfigCrudClient,
  createRuntimeConfigVersionsClient
} from '../../../../src/core/runtime-config/previewRuntimeConfigService.js'
import { handleHttpRequest } from '../../../../services/cloud-functions/src/http/index.js'
import { getPreviewBrandFixture } from './previewBrandFixtures'

type FixtureId = 'mountain-mist' | 'tidal-tea'

export const createBrandConfigDraftForm = ({
  brandName,
  slogan,
  templateId,
  version
}: {
  brandName: string
  slogan: string
  templateId: string
  version: number
}) => ({
  brandName,
  slogan,
  templateId,
  version
})

const runtimeConfigVersionsClient = createRuntimeConfigVersionsClient({
  requestRuntimeConfigVersions: async (request) =>
    handleHttpRequest({
      ...request,
      requestId: `req_versions_${request.params.brandId}`
    })
})

const runtimeConfigCrudClient = createRuntimeConfigCrudClient({
  requestRuntimeConfigMutation: async (request) =>
    handleHttpRequest({
      ...request,
      requestId: `req_${request.routeId}_${request.body.brand_id}_${request.body.version}`
    })
})

export const loadBrandConfigVersionState = async ({ fixtureId }: { fixtureId: FixtureId }) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const { versions } = await runtimeConfigVersionsClient({
    brandId: fixture.brandId
  })

  return {
    brandId: fixture.brandId,
    brandName: fixture.brandName,
    nextDraftVersion: (versions.latestDraftVersion ?? 0) + 1,
    versions
  }
}

export const createBrandConfigDraftFromFixture = ({ fixtureId }: { fixtureId: FixtureId }) => {
  const fixture = getPreviewBrandFixture(fixtureId)

  return createBrandConfigDraftForm({
    brandName: fixture.brandName,
    slogan: fixture.slogan,
    templateId: fixture.templateId,
    version: fixture.draftVersion
  })
}

export const saveBrandConfigDraft = async ({
  fixtureId,
  form
}: {
  fixtureId: FixtureId
  form: ReturnType<typeof createBrandConfigDraftForm>
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const runtimeConfig = buildMockPreviewRuntimeConfig({
    brandName: form.brandName,
    slogan: form.slogan,
    templateId: form.templateId
  }).runtimeConfig

  const { result, requestId } = await runtimeConfigCrudClient.saveDraft({
    brandId: fixture.brandId,
    runtimeConfig,
    templateId: form.templateId,
    version: form.version
  })

  return {
    brandId: fixture.brandId,
    requestId,
    result
  }
}

export const publishBrandConfigDraft = async ({
  fixtureId,
  version
}: {
  fixtureId: FixtureId
  version: number
}) => {
  const fixture = getPreviewBrandFixture(fixtureId)
  const { result, requestId } = await runtimeConfigCrudClient.publish({
    brandId: fixture.brandId,
    version
  })

  return {
    brandId: fixture.brandId,
    requestId,
    result
  }
}
