import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Reporter } from 'vitest/node'

type Message = {
  readonly type: string
  readonly url: string
  readonly message: string
  readonly extract?: string
}

const VALIDATEUR = fileURLToPath(
  import.meta.resolve('vnu-jar/build/dist/vnu.jar'),
)

const ECARTS_DES_DEPENDANCES = [
  {
    dependance: 'recharts',
    motif:
      /^Attribute “[\w-]+” not allowed on element “(text|tspan|path|line|svg|g|rect|circle)”/,
  },
  {
    dependance: 'recharts',
    motif: /^Attribute “(width|height)” not allowed on element “div”/,
  },
  {
    dependance: 'react-day-picker',
    motif:
      /^The “role” attribute must not be used on a “td”|^The “aria-label” attribute must not be specified on any “abbr”/,
  },
  {
    dependance: 'downshift',
    motif: /^Bad value “” for attribute “aria-activedescendant”/,
  },
  {
    dependance: 'react-dsfr',
    motif: /^Attribute “target” not allowed on element “button”/,
  },
  {
    dependance: 'react-dsfr',
    motif: /^The “aria-disabled” attribute must not be used on any “label”/,
  },
  {
    dependance: 'react-dsfr',
    motif:
      /^Bad value “true” for attribute “open” on element “dialog”|^Attribute “open” not allowed on element “div”/,
  },
  {
    dependance: 'react-dsfr',
    motif:
      /^The “aria-labelledby” attribute must not be specified on any “div”/,
  },
  {
    dependance: 'vite',
    motif:
      /^Bad value .*for attribute “src” on element “img”: Illegal character/,
  },
  {
    dependance: 'axe',
    motif: /^The heading “.*skipping \d+ heading level/,
  },
]

const STORIES_RENDUES_PAR_UNE_DEPENDANCE = [
  {
    dependance: '@scalar/api-reference-react',
    story: 'DocumentationDeLApiPage',
  },
]

const vientDUneDependance = ({ message, url }: Message) =>
  ECARTS_DES_DEPENDANCES.some(({ motif }) => motif.test(message)) ||
  STORIES_RENDUES_PAR_UNE_DEPENDANCE.some(({ story }) => url.includes(story))

const javaEstInstalle = () =>
  spawnSync('java', ['-version'], { stdio: 'ignore' }).status === 0

const messagesDuValidateur = (dossier: string): readonly Message[] =>
  JSON.parse(
    spawnSync(
      'java',
      ['-jar', VALIDATEUR, '--format', 'json', '--exit-zero-always', dossier],
      { encoding: 'utf8', maxBuffer: Number.POSITIVE_INFINITY },
    ).stderr,
  ).messages

const enLigne = ({ url, message, extract }: Message) =>
  `${basename(decodeURI(url), '.html')} : ${message} ${extract?.replaceAll(/\s+/g, ' ') ?? ''}`

const defautsDuHtml = (dossier: string): readonly string[] =>
  messagesDuValidateur(dossier)
    .filter(({ type }) => type === 'error')
    .filter((message) => !vientDUneDependance(message))
    .map(enLigne)

export const validiteDuHtml = ({
  bilan,
  javaObligatoire,
}: {
  bilan: string
  javaObligatoire: boolean
}): Reporter => {
  const dossier = join(bilan, 'html')

  return {
    onInit: () => {
      rmSync(dossier, { recursive: true, force: true })
      mkdirSync(dossier, { recursive: true })
    },
    onTestRunEnd: () => {
      if (!existsSync(dossier)) return
      if (!javaObligatoire && !javaEstInstalle()) {
        process.stdout.write('\nHTML non validé : java est introuvable\n')
        return
      }

      const defauts = defautsDuHtml(dossier)
      writeFileSync(join(bilan, 'html.txt'), defauts.join('\n'))
      if (defauts.length === 0) return

      process.stdout.write(
        `\n${defauts.length} erreurs HTML\n${defauts.join('\n')}\n`,
      )
      process.exitCode = 1
    },
  }
}
