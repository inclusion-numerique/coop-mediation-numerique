import Button from '@codegouvfr/react-dsfr/Button'
import type { Meta, StoryObj } from '@storybook/react'
import { expect, waitFor } from 'storybook/test'
import { CodeDepartement } from '@/libraries/insee'
import {
  type Acteur,
  CoordinateurId,
  DescriptionDuTag,
  Effectif,
  MediateurId,
  NomDuCoordinateur,
  NomDuTag,
  role,
  TagId,
} from '../../../../domain'
import type { ListeDesTags } from '../../domain'
import { listeDesTags } from '../filtres/liste-des-tags.filtre'
import { lignesDeLaListe } from '../presenters/liste-des-tags.presenter'
import { ListeDesTagsPage } from './ListeDesTagsPage'

const mediateurId = MediateurId('00000000-0000-4000-8000-000000000001')

const coordinateurId = CoordinateurId('00000000-0000-4000-8000-000000000002')

const rhone = CodeDepartement('69')

const acteur: Acteur = {
  ...role(mediateurId, null),
  equipes: [
    { coordinateurId, coordonneePar: NomDuCoordinateur('Dominique Essai') },
  ],
  departement: rhone,
}

const coordination: Acteur = {
  ...role(null, coordinateurId),
  equipes: [],
  departement: rhone,
}

const tags: ListeDesTags['items'] = [
  {
    tag: {
      id: TagId('00000000-0000-4000-8000-000000000011'),
      nom: NomDuTag('Atelier parentalité'),
      description: DescriptionDuTag(
        'Accompagnements liés aux écrans en famille',
      ),
      portee: {
        _tag: 'Personnel',
        proprietaire: { _tag: 'Mediateur', mediateurId },
      },
    },
    accompagnements: Effectif(12),
  },
  {
    tag: {
      id: TagId('00000000-0000-4000-8000-000000000012'),
      nom: NomDuTag('Semaine du numérique'),
      description: null,
      portee: { _tag: 'Equipe', coordinateurId },
    },
    accompagnements: Effectif(1),
  },
  {
    tag: {
      id: TagId('00000000-0000-4000-8000-000000000013'),
      nom: NomDuTag('Bus numérique'),
      description: DescriptionDuTag('Permanences itinérantes du département'),
      portee: { _tag: 'Departemental', departement: rhone },
    },
    accompagnements: Effectif(1280),
  },
  {
    tag: {
      id: TagId('00000000-0000-4000-8000-000000000014'),
      nom: NomDuTag('France Numérique Ensemble'),
      description: null,
      portee: { _tag: 'National' },
    },
    accompagnements: Effectif(0),
  },
]

const etatDeLaPage = (
  lecteur: Acteur,
  items: ListeDesTags['items'],
  totalItems: number,
) => {
  const { pagination } = listeDesTags.charger({})
  const liste = {
    items,
    totalItems,
    currentPage: pagination.page,
    pageSize: pagination.pageSize,
  }
  return {
    lignes: lignesDeLaListe(lecteur, liste),
    total: totalItems,
    pages: listeDesTags.pagination.liens(
      { chemin: '/coop/mes-tags', parametres: {} },
      liste,
    ),
  }
}

const meta: Meta<typeof ListeDesTagsPage> = {
  title: 'Pages/Tags/Mes tags',
  component: ListeDesTagsPage,
  args: {
    creer: <Button iconId="fr-icon-add-line">Créer un tag</Button>,
    modales: null,
    actions: ({ tag }) => (
      <Button
        iconId="fr-icon-edit-line"
        priority="tertiary no outline"
        size="small"
        title={`Modifier le tag ${tag.nom}`}
      />
    ),
  },
}

export default meta

type Story = StoryObj<typeof ListeDesTagsPage>

export const Mediateur: Story = {
  name: 'Tags d’un médiateur',
  args: { ...etatDeLaPage(acteur, tags, 120), estCoordinateur: false },
}

export const Coordinateur: Story = {
  name: 'Tags d’un coordinateur',
  args: {
    ...etatDeLaPage(coordination, tags.slice(1), 3),
    estCoordinateur: true,
  },
}

export const Vide: Story = {
  name: 'Aucun tag',
  args: { ...etatDeLaPage(acteur, [], 0), estCoordinateur: false },
}

export const TriParVisibilite: Story = {
  name: 'Le tri choisi reste sélectionné',
  tags: ['interaction'],
  args: Mediateur.args ?? {},
  play: async ({ canvas, userEvent }) => {
    const tri = canvas.getByRole('combobox', { name: /Trier par/ })
    await userEvent.selectOptions(tri, 'Visibilité')

    await waitFor(() =>
      expect(
        canvas.getByRole('option', { name: 'Visibilité', selected: true }),
      ).toBeInTheDocument(),
    )
  },
}
