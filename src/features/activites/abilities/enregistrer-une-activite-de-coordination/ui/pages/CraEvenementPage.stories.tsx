import type { Meta, StoryObj } from '@storybook/react'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import {
  RECHERCHER_DES_TAGS_DU_CRA_KEY,
  type TagDuCra,
} from '@/features/activites/action/rechercher-des-tags.key'

import { tagDuFormulaire } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { provide } from '@/libraries/nextjs/injection'
import {
  ActiviteDeCoordinationId,
  CoordinateurId,
  DateDActivite,
  EchelonTerritorial,
  Effectif,
  NomDeLActivite,
  NomDeTag,
  Notes,
  Organisateur,
  Precision,
  TagId,
  TypeDEvenement,
} from '../../../../domain'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '../../action/enregistrer-une-activite-de-coordination.key'
import { formulaireDeLEvenement } from '../presenters/formulaire-de-la-coordination.presenter'
import CraEvenementPage from './CraEvenementPage'

const tagDuCra: TagDuCra = {
  id: 'f0000000-0000-4000-8000-000000000001',
  nom: 'Réseau',
  description: 'Tag fictif',
  badge: {
    libelle: 'Tag personnel',
    classe: 'fr-text-mention--grey',
    infobulle: null,
  },
}

const coordinateurId = CoordinateurId('c0000000-0000-4000-8000-000000000001')

const meta: Meta<typeof CraEvenementPage> = {
  title: 'Pages/Activités/Saisir un évènement',
  component: CraEvenementPage,
  decorators: [
    (Story) => {
      provide(
        ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY,
        async () => ({
          success: true as const,
          data: {
            id: ActiviteDeCoordinationId(
              'b0000000-0000-4000-8000-000000000001',
            ),
            type: 'Evenement' as const,
          },
        }),
      )
      provide(RECHERCHER_DES_TAGS_DU_CRA_KEY, async () => ({
        success: true as const,
        data: [tagDuCra],
      }))
      provide(CREER_UN_TAG_DU_CRA_KEY, async () => ({
        success: true as const,
        data: tagDuCra,
      }))
      return Story()
    },
  ],
  args: {
    coordinateurId,
    initialTagsOptions: [tagDuFormulaire(tagDuCra)],
    visibilitesDeTag: [
      { _tag: 'Personnel' },
      {
        _tag: 'Equipe',
        coordinateurId,
        numero: 1,
        coordonneePar: 'Camille Exemple',
      },
      { _tag: 'Departemental' },
    ],
  },
}

export default meta

type Story = StoryObj<typeof CraEvenementPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: { date: '2026-06-15', tags: [] },
  },
}

export const Modification: Story = {
  name: 'Modification',
  args: {
    defaultValues: formulaireDeLEvenement({
      id: ActiviteDeCoordinationId('b0000000-0000-4000-8000-000000000001'),
      coordinateurId,
      date: DateDActivite('2026-06-10'),
      tags: [
        {
          id: TagId('f0000000-0000-4000-8000-000000000001'),
          nom: NomDeTag('Réseau'),
        },
      ],
      notes: Notes('<p>Bilan positif</p>'),
      creation: new Date('2026-06-10T09:00:00.000Z'),
      modification: new Date('2026-06-10T09:00:00.000Z'),
      _tag: 'Evenement',
      nom: NomDeLActivite('Forum fictif'),
      typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('NecLocal') },
      organisateurs: {
        valeurs: [Organisateur('Commune')],
        autre: Precision('Médiathèque'),
      },
      echelon: EchelonTerritorial('Departemental'),
      participants: Effectif(40),
    }),
  },
}
