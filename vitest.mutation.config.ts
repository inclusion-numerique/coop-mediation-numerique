import { defineConfig, mergeConfig } from 'vitest/config'
import base, { projetUnitaire } from './vitest.config'

export default mergeConfig(
  { ...base, test: { ...base.test, projects: [] } },
  defineConfig({ test: { projects: [projetUnitaire] } }),
)
