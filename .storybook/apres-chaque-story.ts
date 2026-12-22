import { beforeEach, type RunnerTestCase } from 'vitest'
import { estUnEcartVisuel } from './ecart-visuel'

const enPanne = ({ result }: Readonly<RunnerTestCase>) =>
  result?.errors?.some((erreur) => !estUnEcartVisuel(erreur)) ?? false

export const apresChaqueStory = (
  verifier: (story: Readonly<RunnerTestCase>) => Promise<void>,
) =>
  beforeEach(({ task, onTestFinished }) => {
    onTestFinished(async () => {
      if (enPanne(task)) {
        return
      }
      await verifier(task)
    })
  })
