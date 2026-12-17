import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import {
  ServerActionError,
  type ServerActionResult,
  ServerActionSuccess,
} from '@/libraries/nextjs'
import { inject, keyFor } from '@/libraries/nextjs/injection'
import { ActionTemoin, donneesEnvoyees } from '@/libraries/nextjs/temoin'
import { Toaster } from '@/libraries/ui/toast'
import {
  type Analysis,
  analyserLaFeuille,
} from '../../domain/analyse-de-l-import'
import type { FeuilleImport } from '../../domain/feuille-import'
import type { ImporterBeneficiaires } from '../components/ImportBeneficiairesAnalyseContent'
import { ImporterBeneficiairesAnalysePage } from './ImporterBeneficiairesAnalysePage'

const enTetes: FeuilleImport = [
  ['Instructions'],
  ['Nom', 'Prénom', 'Année de naissance', 'Commune', 'Commune', 'Commune'],
  ['Nom', 'Prénom', 'Année de naissance', 'Nom', 'Code INSEE', 'Code postal'],
]

const lignesValides: FeuilleImport = [
  [
    'Exemple',
    'Camille',
    1970,
    'Blaziert',
    '32057',
    '32100',
    null,
    'camille.exemple@example.com',
    'Féminin',
    'Préfère le matin',
  ],
  ['Fictif', 'Dominique', 1985, null, null, null, null, null, null, null],
]

const lignesInvalides: FeuilleImport = [
  ['Exemple', null, 1970, 'Bourges', '32057', '18000', null, null, 'Autre'],
  [null, 'Dominique', 25_569, null, null, null, null, null, null],
]

const analyser = analyserLaFeuille({
  findCommuneByInsee: () => ({
    codeInsee: '32057',
    nom: 'Blaziert',
    codePostal: '32100',
  }),
})

const analyse = (lignes: FeuilleImport): Analysis =>
  analyser({
    feuille: [...enTetes, ...lignes],
    maintenant: new Date('2026-06-15T12:00:00.000Z'),
  })

const analyseEnregistree = (id: string, lignes: FeuilleImport) => () => {
  const cle = `beneficiaire-import-analysis-${id}`
  sessionStorage.setItem(cle, JSON.stringify(analyse(lignes)))
  return () => sessionStorage.removeItem(cle)
}

const meta: Meta<typeof ImporterBeneficiairesAnalysePage> = {
  title: 'Pages/Bénéficiaire/Analyse d’un import',
  component: ImporterBeneficiairesAnalysePage,
  args: {
    importer: async () => ({ success: true as const, data: { importes: 2 } }),
  },
}

export default meta

type Story = StoryObj<typeof ImporterBeneficiairesAnalysePage>

export const SansErreur: Story = {
  name: 'Sans erreur',
  args: { analysisId: 'sans-erreur' },
  beforeEach: analyseEnregistree('sans-erreur', lignesValides),
}

export const AvecErreurs: Story = {
  name: 'Avec erreurs',
  args: { analysisId: 'avec-erreurs' },
  beforeEach: analyseEnregistree('avec-erreurs', [
    ...lignesValides,
    ...lignesInvalides,
  ]),
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const IMPORTER = keyFor<ImporterBeneficiaires>(
  'importer-beneficiaires.story.importer',
)

const quiRepond =
  (reponse: ServerActionResult<{ importes: number }>): Decorator =>
  (Story) => (
    <ActionTemoin bind={IMPORTER} reponse={reponse}>
      <Toaster />
      {Story()}
    </ActionTemoin>
  )

const validerLImport = ({ canvas, userEvent }: Scenario) =>
  userEvent.click(canvas.getByRole('button', { name: 'Valider l’import' }))

export const ImportConfirme: Story = {
  name: 'Valider importe les lignes analysées et le confirme',
  tags: ['interaction'],
  args: {
    analysisId: 'import-confirme',
    importer: (analyseValidee) => inject(IMPORTER)(analyseValidee),
  },
  beforeEach: analyseEnregistree('import-confirme', lignesValides),
  decorators: [quiRepond(ServerActionSuccess({ importes: 2 }))],
  play: async (scenario) => {
    await validerLImport(scenario)

    await scenario.canvas.findByText('2 bénéficiaires importés')
    await expect(donneesEnvoyees(scenario.canvas)).toMatchObject([
      {
        rows: [
          { values: { prenom: 'Camille', nom: 'Exemple' } },
          { values: { prenom: 'Dominique', nom: 'Fictif' } },
        ],
      },
    ])
  },
}

export const Refus: Story = {
  name: 'Un refus s’explique et permet de réessayer',
  tags: ['interaction'],
  args: {
    analysisId: 'import-refuse',
    importer: (analyseValidee) => inject(IMPORTER)(analyseValidee),
  },
  beforeEach: analyseEnregistree('import-refuse', lignesValides),
  decorators: [quiRepond(ServerActionError('NonConnecte'))],
  play: async (scenario) => {
    await validerLImport(scenario)
    await scenario.canvas.findByText(
      'Votre session a expiré, reconnectez-vous.',
    )
    await validerLImport(scenario)

    await waitFor(() =>
      expect(donneesEnvoyees(scenario.canvas)).toHaveLength(2),
    )
  },
}

export const ErreursLisibles: Story = {
  name: 'Chaque erreur se lit dans sa cellule, sans survol',
  tags: ['interaction'],
  args: { analysisId: 'erreurs-lisibles' },
  beforeEach: analyseEnregistree('erreurs-lisibles', lignesInvalides),
  play: async ({ canvas }) => {
    await expect(
      canvas.getByRole('row', { name: /^Erreur Exemple Le prénom est/ }),
    ).toBeVisible()
    await expect(canvas.getByText('Le prénom est obligatoire')).toBeVisible()
  },
}
