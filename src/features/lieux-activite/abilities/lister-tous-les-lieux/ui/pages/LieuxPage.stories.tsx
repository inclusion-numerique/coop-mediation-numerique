import type { Decorator, Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { rechercheLibre } from '@/libraries/etat-d-url'
import { useFiltre } from '@/libraries/etat-d-url/filtres'
import type {
  LigneDeLaListe,
  PageDeLieux,
} from '../../domain/ligne-de-la-liste'
import {
  criteresDeLaListe,
  liensDeLaListe,
} from '../filtres/liste-des-lieux.filtre'
import { LieuxPage } from './LieuxPage'

const ligne: LigneDeLaListe = {
  id: '00000000-0000-0000-0000-000000000001',
  nom: 'Médiathèque Exemple',
  adresse: '12 rue de la Paix',
  commune: 'Reims',
  codePostal: '51100',
  siret: '00000000000001',
  typologies: ['BIB'],
  visiblePourCartographieNationale: true,
  structureCartographieNationaleId: 'exemple_1',
  adresseAPreciser: false,
  creation: new Date('2025-02-03T09:00:00.000Z'),
  modification: new Date('2026-04-15T14:30:00.000Z'),
  _count: { mediateursEnActivite: 3, activites: 128 },
}

const lignes: LigneDeLaListe[] = [
  ligne,
  {
    ...ligne,
    id: '00000000-0000-0000-0000-000000000002',
    nom: 'Espace numérique Exemple',
    structureCartographieNationaleId: null,
  },
  {
    ...ligne,
    id: '00000000-0000-0000-0000-000000000003',
    nom: 'Tiers-lieu Exemple',
    siret: null,
    typologies: [],
    visiblePourCartographieNationale: false,
    structureCartographieNationaleId: null,
    adresseAPreciser: true,
    _count: { mediateursEnActivite: 0, activites: 0 },
  },
]

const premierePage = criteresDeLaListe({})

const page = (items: LigneDeLaListe[], totalItems: number): PageDeLieux => ({
  items,
  totalItems,
  totalCount: 1240,
  currentPage: premierePage.page,
  pageSize: premierePage.pageSize,
})

const meta: Meta<typeof LieuxPage> = {
  title: 'Pages/Lieux d’activité/Liste des lieux',
  component: LieuxPage,
}

export default meta

type Story = StoryObj<typeof LieuxPage>

export const AvecLieux: Story = {
  name: 'Avec des lieux',
  args: {
    lieux: page(lignes, 1240),
    liens: liensDeLaListe({}, page(lignes, 1240)),
  },
}

export const AucunResultat: Story = {
  name: 'Aucun résultat',
  args: {
    lieux: page([], 0),
    liens: liensDeLaListe({ recherche: 'zzz' }, page([], 0)),
  },
}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const RechercheAppliquee = () => {
  const [{ recherche }] = useFiltre(rechercheLibre.parametres)

  return <output aria-label="Recherche appliquée">{recherche}</output>
}

const avecRechercheAppliquee: Decorator = (Story) => (
  <>
    {Story()}
    <RechercheAppliquee />
  </>
)

const saisir = async ({ canvas, userEvent }: Scenario, texte: string) =>
  userEvent.type(
    await canvas.findByRole(
      'searchbox',
      { name: 'Rechercher un lieu d’activité' },
      { timeout: 5000 },
    ),
    texte,
  )

export const RechercheValidee: Story = {
  name: 'Une recherche validée s’applique à la liste',
  tags: ['interaction'],
  args: AvecLieux.args ?? {},
  decorators: [avecRechercheAppliquee],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await saisir(scenario, '  médiathèque ')
    await expect(
      canvas.getByLabelText('Recherche appliquée'),
    ).toBeEmptyDOMElement()
    await userEvent.click(canvas.getByRole('button', { name: 'Rechercher' }))

    await waitFor(() =>
      expect(canvas.getByLabelText('Recherche appliquée')).toHaveTextContent(
        /^médiathèque$/,
      ),
    )
  },
}

export const RechercheEffacee: Story = {
  name: 'Effacer la recherche rend toute la liste',
  tags: ['interaction'],
  args: AvecLieux.args ?? {},
  decorators: [avecRechercheAppliquee],
  play: async (scenario) => {
    const { canvas, userEvent } = scenario
    await saisir(scenario, 'médiathèque{Enter}')
    await waitFor(() =>
      expect(canvas.getByLabelText('Recherche appliquée')).toHaveTextContent(
        'médiathèque',
      ),
    )
    await userEvent.clear(
      canvas.getByRole('searchbox', { name: 'Rechercher un lieu d’activité' }),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Rechercher' }))

    await waitFor(() =>
      expect(
        canvas.getByLabelText('Recherche appliquée'),
      ).toBeEmptyDOMElement(),
    )
  },
}
