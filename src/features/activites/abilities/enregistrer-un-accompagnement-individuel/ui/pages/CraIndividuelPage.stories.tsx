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
import { lieuDuCra } from '@/features/activites/ui/presenters/saisie/lieu-du-cra.presenter'
import { optionsDeDuree } from '@/features/activites/ui/presenters/saisie/options-de-duree.presenter'
import { tagDuFormulaire } from '@/features/activites/ui/presenters/saisie/tag-du-cra.presenter'
import { provide } from '@/libraries/nextjs/injection'
import {
  ActiviteId,
  Autonomie,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  EmployeuseId,
  Genre,
  Materiel,
  MediateurId,
  Notes,
  PrecisionDeDemarche,
  StatutSocial,
  StructureDeRedirection,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TrancheDAge,
} from '../../../../domain'
import { ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY } from '../../action/enregistrer-un-accompagnement-individuel.key'
import { craIndividuelDefaultValues } from '../forms/valeurs-par-defaut-du-cra-individuel.form-data'
import { formulaireDeLAccompagnementIndividuel } from '../presenters/formulaire-de-l-accompagnement-individuel.presenter'
import CraIndividuelPage from './CraIndividuelPage'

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

const meta: Meta<typeof CraIndividuelPage> = {
  title: 'Pages/Activités/Saisir un accompagnement individuel',
  component: CraIndividuelPage,
  decorators: [
    (Story) => {
      provide(
        ENREGISTRER_UN_ACCOMPAGNEMENT_INDIVIDUEL_ACTION_KEY,
        async () => ({
          success: true as const,
          data: {
            id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
            type: 'Individuel' as const,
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

type Story = StoryObj<typeof CraIndividuelPage>

export const NouvelleSaisie: Story = {
  name: 'Nouvelle saisie',
  args: {
    defaultValues: {
      date: '2026-06-15',
      duree: {},
      tags: [],
      structure: lieuDuCra(lieu),
      ...craIndividuelDefaultValues({}),
    },
  },
}

const commune = Commune({
  nom: 'Bourges',
  codePostal: '18000',
  codeInsee: '18033',
})

export const Modification: Story = {
  name: 'Modification, bénéficiaire anonyme à domicile',
  args: {
    defaultValues: formulaireDeLAccompagnementIndividuel(
      {
        _tag: 'Individuel',
        id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
        mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
        date: DateDActivite('2026-06-10'),
        duree: DureeEnMinutes(45),
        lieu: { _tag: 'Domicile', commune },
        thematiques: {
          mediation: [ThematiqueDeMediation('Email')],
          demarche: {
            thematiques: [ThematiqueAdministrative('Logement')],
            precision: PrecisionDeDemarche('Demande de logement'),
          },
        },
        equipement: { _tag: 'Materiels', materiels: [Materiel('Telephone')] },
        tags: [],
        notes: Notes('<p>À revoir</p>'),
        origine: { _tag: 'Saisie' },
        employeuse: EmployeuseId(1),
        conseillerNumerique: false,
        creation: new Date('2026-06-10T09:00:00.000Z'),
        modification: new Date('2026-06-10T09:00:00.000Z'),
        beneficiaire: {
          _tag: 'Anonyme',
          dejaAccompagne: true,
          profil: {
            genre: Genre('Feminin'),
            trancheDAge: TrancheDAge('SoixanteDixPlus'),
            statutSocial: StatutSocial('Retraite'),
            residence: commune,
          },
        },
        autonomie: Autonomie('PartiellementAutonome'),
        orientation: {
          _tag: 'Oriente',
          vers: StructureDeRedirection('Administration'),
        },
      },
      { lieu: null, suivis: [], tags: [], rendezVous: null },
    ),
  },
}
