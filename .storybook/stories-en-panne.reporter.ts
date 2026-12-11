import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import type { Reporter, TestCase, TestModule } from 'vitest/node'

type Erreur = { readonly message: string }

const ecartVisuel = ({ message }: Erreur) =>
  message.includes('toMatchScreenshot')

const erreursDuTest = (test: TestCase): readonly Erreur[] =>
  test.result().errors ?? []

const pannesDuModule = (module: TestModule): readonly string[] => [
  ...module.errors().map(({ message }) => `${module.moduleId} : ${message}`),
  ...[...module.children.allTests('failed')].flatMap((test) =>
    erreursDuTest(test)
      .filter((erreur) => !ecartVisuel(erreur))
      .map(
        ({ message }) => `${module.moduleId} > ${test.fullName} : ${message}`,
      ),
  ),
]

export const storiesEnPanne = (fichier: string): Reporter => ({
  onTestRunEnd: (modules, erreursNonRattrapees) => {
    const pannes = [
      ...modules.flatMap(pannesDuModule),
      ...erreursNonRattrapees.map(({ message }) => message),
    ]
    mkdirSync(dirname(fichier), { recursive: true })
    writeFileSync(fichier, pannes.join('\n'))
  },
})
