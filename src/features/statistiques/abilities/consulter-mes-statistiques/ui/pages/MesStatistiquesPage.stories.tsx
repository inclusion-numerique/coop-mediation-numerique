import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor, within } from 'storybook/test'
import { RECHERCHER_LES_LIEUX_DES_STATISTIQUES_ACTION_KEY } from '@/features/statistiques/action/rechercher-les-lieux-des-statistiques.key'
import {
  impressionDesStatistiques,
  sectionActivites,
  sectionBeneficiaires,
  sectionGenerale,
} from '@/features/statistiques/ui/slots/sections-des-statistiques.slot'
import { ServerActionSuccess } from '@/libraries/nextjs'
import { provide } from '@/libraries/nextjs/injection'
import { MesStatistiquesPage } from './MesStatistiquesPage'

const Emplacement = ({ nom }: { nom: string }) => (
  <p className="fr-p-4v fr-background-alt--grey fr-border-radius--8 fr-mb-0">
    {nom}
  </p>
)

const emplacement = (nom: string) => <Emplacement nom={nom} />

export default {
  title: 'Mes statistiques',
  component: MesStatistiquesPage,
  decorators: [
    (Story) => {
      provide(RECHERCHER_LES_LIEUX_DES_STATISTIQUES_ACTION_KEY, async () =>
        ServerActionSuccess([]),
      )
      return <Story />
    },
  ],
} satisfies Meta<typeof MesStatistiquesPage>

type Story = StoryObj<typeof MesStatistiquesPage>

export const Statistiques: Story = {
  name: 'Statistiques',
  args: {
    barreDeFiltres: (actions) => actions,
    filtres: { libelles: [], requete: '' },
    user: { coordinateur: null, mediateur: null, emplois: [] },
    hasCrasV1: false,
    accompagnementsCount: Promise.resolve(420),
    partage: null,
    impression: impressionDesStatistiques({
      libelles: [],
      statistiques: null,
      imprimees: () => ({
        generale: {
          chiffresCles: <Emplacement nom="Chiffres clés" />,
          graphiques: <Emplacement nom="Graphiques" />,
        },
        activites: {
          types: <Emplacement nom="Types d’activité" />,
          thematiques: <Emplacement nom="Thématiques" />,
          demarches: <Emplacement nom="Démarches" />,
          tags: <Emplacement nom="Tags" />,
          materiels: <Emplacement nom="Matériels" />,
          canaux: <Emplacement nom="Canaux" />,
          durees: <Emplacement nom="Durées" />,
          lieux: <Emplacement nom="Lieux" />,
        },
        beneficiaires: {
          profil: <Emplacement nom="Profil" />,
          communes: <Emplacement nom="Communes de résidence" />,
        },
      }),
    }),
    generale: sectionGenerale({
      chiffresCles: emplacement('Chiffres clés'),
      graphique: emplacement('Graphique des accompagnements'),
    }),
    activites: sectionActivites(
      {
        types: emplacement('Types d’activité'),
        thematiques: emplacement('Thématiques'),
        demarches: emplacement('Démarches'),
        tags: emplacement('Tags'),
        materiels: emplacement('Matériels'),
        canauxEtDurees: emplacement('Canaux et durées'),
        lieux: emplacement('Lieux'),
        communes: emplacement('Communes'),
      },
      { canManageTags: true },
    ),
    beneficiaires: sectionBeneficiaires({
      profil: emplacement('Profil des bénéficiaires'),
      communes: emplacement('Communes de résidence'),
    }),
  },
}

const statistiques = Statistiques.args ?? {}

type Scenario = Parameters<NonNullable<Story['play']>>[0]

const basculerVers = async (
  { canvas, userEvent }: Scenario,
  bascule: string,
  choix: RegExp,
) => {
  const groupe = within(await canvas.findByRole('tablist', { name: bascule }))
  await userEvent.click(groupe.getByRole('tab', { name: choix }))
}

const sectionAffichee = async (
  { canvas }: Scenario,
  { affichee, masquee }: { affichee: string; masquee: string },
) => {
  const page = within(canvas.getByRole('main'))
  await expect(await page.findByText(affichee)).toBeVisible()
  await expect(page.queryByText(masquee)).not.toBeInTheDocument()
}

export const ParTag: Story = {
  name: 'Les thématiques laissent place aux tags',
  tags: ['interaction'],
  args: statistiques,
  play: async (scenario) => {
    await basculerVers(
      scenario,
      'Affichage des thématiques des accompagnements',
      /Tags spécifiques/,
    )

    await sectionAffichee(scenario, {
      affichee: 'Tags',
      masquee: 'Thématiques',
    })
  },
}

export const ParCommune: Story = {
  name: 'Les lieux laissent place aux communes',
  tags: ['interaction'],
  args: statistiques,
  play: async (scenario) => {
    await basculerVers(
      scenario,
      'Affichage du nombre d’accompagnements',
      /Par communes/,
    )

    await sectionAffichee(scenario, { affichee: 'Communes', masquee: 'Lieux' })
  },
}

export const Export: Story = {
  name: 'Avant d’exporter, la modale rappelle les filtres',
  tags: ['interaction'],
  args: {
    ...statistiques,
    filtres: { libelles: ['Accompagnement individuel'], requete: '' },
  },
  play: async ({ canvas, userEvent }) => {
    await waitFor(() =>
      expect(document.querySelector('#export-statistiques')).toHaveAttribute(
        'data-fr-js-modal',
      ),
    )
    await userEvent.click(canvas.getByRole('button', { name: 'Exporter' }))

    const modale = within(
      await canvas.findByRole('dialog', {
        name: 'Exports des accompagnements',
      }),
    )
    await expect(modale.getByText('Accompagnement individuel')).toBeVisible()
    await expect(modale.getByText('420')).toBeVisible()
  },
}
