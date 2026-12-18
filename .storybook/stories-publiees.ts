import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'
import { MAINTENANT } from './maintenant'

type Entree = {
  readonly id: string
  readonly title: string
  readonly name: string
  readonly type: 'story' | 'docs'
  readonly tags?: readonly string[]
}

type Index = { readonly entries: Readonly<Record<string, Entree>> }

type Rapport = {
  readonly type: string
  readonly status: string
  readonly result?: {
    readonly violations?: readonly {
      readonly id: string
      readonly help: string
    }[]
  }
}

type Resultat = { readonly status: string; readonly errors: readonly string[] }

type Canal = {
  readonly on: (
    evenement: string,
    ecouteur: (...valeurs: never[]) => void,
  ) => void
}

declare global {
  var __resultatDeLaStory: Resultat | undefined
  var __erreursDeLaStory: readonly string[]
  var __canalDeStorybook: Canal | undefined
}

export type StoryPubliee = { readonly titre: string; readonly id: string }

const estUneStoryAffichee = ({ type, tags = [] }: Entree): boolean =>
  type === 'story' && tags.includes('test') && !tags.includes('interaction')

const lireLIndex = (index: string): Index =>
  JSON.parse(readFileSync(index, 'utf8'))

export const storiesPubliees = (index: string): readonly StoryPubliee[] =>
  Object.values(lireLIndex(index).entries)
    .filter(estUneStoryAffichee)
    .map(({ id, title, name }) => ({ titre: `${title} › ${name}`, id }))

const capturerLeResultat = () => {
  globalThis.__erreursDeLaStory = []

  const ajouter = (...erreurs: readonly string[]) => {
    globalThis.__erreursDeLaStory = [
      ...globalThis.__erreursDeLaStory,
      ...erreurs,
    ]
  }

  const serialiser = (erreur: Error) =>
    erreur.stack ?? `${erreur.name}: ${erreur.message}`

  const decrireLeRapport = (rapport: Rapport) =>
    [
      `Rapport ${rapport.type} en échec`,
      ...(rapport.result?.violations ?? []).map(
        ({ id, help }) => `- ${id} : ${help}`,
      ),
    ].join('\n')

  const ecouter = (canal: Canal) => {
    canal.on(
      'storyErrored',
      ({ title, description }: { title: string; description: string }) =>
        ajouter(`${title}\n${description}`),
    )
    canal.on('storyThrewException', (erreur: Error) =>
      ajouter(serialiser(erreur)),
    )
    canal.on('playFunctionThrewException', (erreur: Error) =>
      ajouter(serialiser(erreur)),
    )
    canal.on('unhandledErrorsWhilePlaying', (nonRattrapees: Error[]) =>
      ajouter(...nonRattrapees.map(serialiser)),
    )
    canal.on('storyMissing', (id: string) => {
      globalThis.__resultatDeLaStory = {
        status: 'missing',
        errors: [`Story « ${id} » introuvable`],
      }
    })
    canal.on(
      'storyFinished',
      ({ status, reporters }: { status: string; reporters: Rapport[] }) => {
        ajouter(
          ...reporters
            .filter((rapport) => rapport.status === 'failed')
            .map(decrireLeRapport),
        )
        globalThis.__resultatDeLaStory = {
          status,
          errors: globalThis.__erreursDeLaStory,
        }
      },
    )
  }

  Object.defineProperty(globalThis, '__STORYBOOK_ADDONS_CHANNEL__', {
    configurable: true,
    get: () => globalThis.__canalDeStorybook,
    set: (canal: Canal) => {
      globalThis.__canalDeStorybook = canal
      ecouter(canal)
    },
  })
}

const journalDeLaPage = (page: Page): readonly string[] => {
  const journal: string[] = []
  page.on(
    'console',
    (message) => message.type() === 'error' && journal.push(message.text()),
  )
  page.on('pageerror', (erreur) => journal.push(erreur.stack ?? erreur.message))
  return journal
}

const resultatDeLaStory = async (page: Page): Promise<Resultat> =>
  (await (
    await page.waitForFunction(() => globalThis.__resultatDeLaStory)
  ).jsonValue()) ?? { status: 'absent', errors: [] }

export const afficherLaStory = async (
  page: Page,
  { titre, id }: StoryPubliee,
): Promise<readonly string[]> => {
  const journal = journalDeLaPage(page)
  await page.clock.setFixedTime(MAINTENANT)
  await page.addInitScript(capturerLeResultat)
  await page.goto(`/iframe.html?id=${id}&viewMode=story`)
  const { status, errors } = await resultatDeLaStory(page)

  return status === 'success' && errors.length === 0 && journal.length === 0
    ? []
    : [
        `La story « ${titre} » ne s’affiche pas (${status}) : /?path=/story/${id}`,
        ...errors,
        ...journal,
      ]
}
