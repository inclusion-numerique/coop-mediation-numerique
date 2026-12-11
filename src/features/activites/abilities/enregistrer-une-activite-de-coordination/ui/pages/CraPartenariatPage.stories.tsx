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
  NatureDePartenariat,
  NomDeStructure,
  NomDeTag,
  Notes,
  Precision,
  TagId,
  TypeDeStructurePartenaire,
} from '../../../../domain'
import { ENREGISTRER_UNE_ACTIVITE_DE_COORDINATION_ACTION_KEY } from '../../action/enregistrer-une-activite-de-coordination.key'
import { formulaireDuPartenariat } from '../presenters/formulaire-de-la-coordination.presenter'
import CraPartenariatPage from './CraPartenariatPage'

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

const meta: Meta<typeof CraPartenariatPage> = {
  title: 'Pages/Activités/Saisir un partenariat',
  component: CraPartenariatPage,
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
            type: 'Partenariat' as const,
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

type Story = StoryObj<typeof CraPartenariatPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: {
      date: '2026-06-15',
      tags: [],
      structuresPartenaires: [{}],
    },
  },
}

export const Modification: Story = {
  name: 'Modification',
  args: {
    defaultValues: formulaireDuPartenariat({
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
      _tag: 'Partenariat',
      nom: null,
      natures: { valeurs: [NatureDePartenariat('RDVElu')], autre: null },
      structuresPartenaires: [
        {
          nom: NomDeStructure('Mairie fictive'),
          type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
        },
        {
          nom: NomDeStructure('Collectif fictif'),
          type: { _tag: 'Autre', precision: Precision('Collectif citoyen') },
        },
      ],
      echelon: null,
    }),
  },
}
