import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const rootDir = resolve(__dirname, '..', '..')

describe('phase 0 workspace foundation', () => {
  it('declares the pnpm workspace layout for target apps and packages', () => {
    const workspaceFile = resolve(rootDir, 'pnpm-workspace.yaml')

    expect(existsSync(workspaceFile)).toBe(true)

    const content = readFileSync(workspaceFile, 'utf8')

    expect(content).toContain("  - 'apps/*'")
    expect(content).toContain("  - 'services/*'")
    expect(content).toContain("  - 'packages/*'")
  })

  it('creates the target skeleton directories for apps, services, and packages', () => {
    const requiredPaths = [
      'apps/consumer-ux/package.json',
      'apps/brand-admin/package.json',
      'apps/super-admin/package.json',
      'services/cloud-functions/package.json',
      'services/cloudrun-workers/package.json',
      'packages/shared-config/package.json',
      'packages/shared-contracts'
    ]

    requiredPaths.forEach((relativePath) => {
      expect(existsSync(resolve(rootDir, relativePath))).toBe(true)
    })
  })
})
