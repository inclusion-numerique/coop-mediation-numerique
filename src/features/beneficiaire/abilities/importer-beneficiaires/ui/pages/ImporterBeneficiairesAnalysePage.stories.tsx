import type { Meta, StoryObj } from '@storybook/react'
import {
  type Analysis,
  analyserLaFeuille,
} from '../../domain/analyse-de-l-import'
import type { FeuilleImport } from '../../domain/feuille-import'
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
