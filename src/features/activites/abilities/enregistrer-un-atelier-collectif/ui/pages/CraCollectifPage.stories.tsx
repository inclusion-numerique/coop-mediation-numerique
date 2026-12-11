import type { Meta, StoryObj } from '@storybook/react'
import { CREER_UN_TAG_DU_CRA_KEY } from '@/features/activites/action/creer-un-tag.key'
import {
  type BeneficiaireTrouveParLeCra,
  RECHERCHER_DES_BENEFICIAIRES_DU_CRA_KEY,
} from '@/features/activites/action/rechercher-des-beneficiaires.key'
import {
  type LieuTrouveParLeCra,
  RECHERCHER_DES_LIEUX_DU_CRA_KEY,
} from '@/features/activites/action/rechercher-des-lieux.key'
import {
  RECHERCHER_DES_TAGS_DU_CRA_KEY,
  type TagDuCra,
} from '@/features/activites/action/rechercher-des-tags.key'
import { dureeDepuisLesMinutes } from '@/features/activites/ui/forms/saisie/duree.form-data'
import { beneficiaireDuCra } from '@/features/activites/ui/presenters/saisie/beneficiaire-du-cra.presenter'
import { lieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import { optionsDeDuree } from '@/features/activites/ui/presenters/saisie/options-de-duree.presenter'
import { tagDuFormulaire } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { provide } from '@/libraries/nextjs/injection'
import { ActiviteId } from '../../../../domain'
import { ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY } from '../../action/enregistrer-un-atelier-collectif.key'
import { craCollectifDefaultValues } from '../forms/valeurs-par-defaut-du-cra-collectif.form-data'
import CraCollectifPage from './CraCollectifPage'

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

const lieu: LieuTrouveParLeCra = {
  id: 'd0000000-0000-4000-8000-000000000001',
  nom: 'Médiathèque fictive',
  adresse: {
    voie: '1 rue de l’Exemple',
    code_postal: '18000',
    commune: 'Bourges',
  },
  lePlusUtilise: true,
}

const beneficiaire: BeneficiaireTrouveParLeCra = {
  id: 'e0000000-0000-4000-8000-000000000001',
  prenom: 'Camille',
  nom: 'Exemple',
  communeResidence: {
    commune: 'Bourges',
    codePostal: '18000',
    codeInsee: '18033',
  },
}

const meta: Meta<typeof CraCollectifPage> = {
  title: 'Pages/Activités/Saisir un atelier collectif',
  component: CraCollectifPage,
  decorators: [
    (Story) => {
      provide(ENREGISTRER_UN_ATELIER_COLLECTIF_ACTION_KEY, async () => ({
        success: true as const,
        data: {
          id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
          type: 'Collectif' as const,
        },
      }))
      provide(RECHERCHER_DES_TAGS_DU_CRA_KEY, async () => ({
        success: true as const,
        data: [tagDuCra],
      }))
      provide(CREER_UN_TAG_DU_CRA_KEY, async () => ({
        success: true as const,
        data: tagDuCra,
      }))
      provide(RECHERCHER_DES_LIEUX_DU_CRA_KEY, async () => ({
        success: true as const,
        data: [lieu],
      }))
      provide(RECHERCHER_DES_BENEFICIAIRES_DU_CRA_KEY, async () => ({
        success: true as const,
        data: { beneficiaires: [beneficiaire] },
      }))
      return Story()
    },
  ],
  args: {
    mediateurId: 'c0000000-0000-4000-8000-000000000001',
    beneficiairesProposes: [beneficiaire],
    lieuxProposes: [lieuDuCra(lieu)],
    initialTagsOptions: [tagDuFormulaire(tagDuCra)],
    dureeOptions: optionsDeDuree({ dureesFrequentes: [45], incluse: null }),
    visibilitesDeTag: [{ _tag: 'Personnel' }],
  },
}

export default meta

type Story = StoryObj<typeof CraCollectifPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: {
      date: '2026-06-15',
      duree: {},
      tags: [],
      structure: lieuDuCra(lieu),
      ...craCollectifDefaultValues({}),
    },
  },
}

export const Modification: Story = {
  name: 'Modification, avec participants',
  args: {
    defaultValues: {
      id: 'b0000000-0000-4000-8000-000000000001',
      date: '2026-06-10',
      duree: dureeDepuisLesMinutes(120) ?? {},
      typeLieu: 'LieuActivite',
      structure: lieuDuCra(lieu),
      thematiques: ['Email'],
      materiel: ['Ordinateur'],
      titreAtelier: 'Découvrir sa messagerie',
      niveau: 'Debutant',
      tags: [{ id: tagDuCra.id }],
      ...craCollectifDefaultValues({
        participants: [beneficiaireDuCra(beneficiaire)],
        participantsAnonymes: {
          total: 4,
          dejaAccompagne: 1,
          genreMasculin: 1,
          genreFeminin: 3,
        },
      }),
    },
  },
}
