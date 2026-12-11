import {
  Adresse,
  Courriel,
  Nom,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Meta, StoryObj } from '@storybook/react'
import { LieuId } from '@/features/lieux-activite/domain/identifiants/lieu-id'
import { MediateurId } from '@/features/lieux-activite/domain/identifiants/mediateur-id'
import type { LieuAFusionner } from '../../domain'
import { champsCommuns } from '../../domain/champs-communs'
import { ApercuDeLaFusionPage } from './ApercuDeLaFusionPage'

const cible: LieuAFusionner = {
  id: LieuId('00000000-0000-0000-0000-000000000001'),
  nom: Nom('Médiathèque Exemple'),
  adresse: Adresse({
    voie: '12 rue de la Paix',
    commune: 'Reims',
    code_postal: '51100',
  }),
  siret: null,
  rna: null,
  structureCartographieNationaleId: null,
  employesIds: [],
  mediateursEnActiviteIds: [
    MediateurId('00000000-0000-0000-0000-000000000011'),
    MediateurId('00000000-0000-0000-0000-000000000012'),
  ],
  activitesEmployeurIds: [],
  activitesLieuIds: ['activite-1', 'activite-2'],
  typologies: ['BIB'],
  services: ['Aide aux démarches administratives'],
  publicsSpecifiquementAdresses: ['Seniors'],
  priseEnChargeSpecifique: [],
  fraisACharge: [],
  dispositifProgrammesNationaux: [],
  formationsLabels: [],
  autresFormationsLabels: [],
  itinerance: [],
  modalitesAcces: ['Se présenter'],
  modalitesAccompagnement: ['En autonomie'],
  courriels: [Courriel('contact@example.org')],
}

const source: LieuAFusionner = {
  ...cible,
  id: LieuId('00000000-0000-0000-0000-000000000002'),
  nom: Nom('Espace numérique Exemple'),
  adresse: null,
  mediateursEnActiviteIds: [
    MediateurId('00000000-0000-0000-0000-000000000012'),
    MediateurId('00000000-0000-0000-0000-000000000013'),
  ],
  activitesLieuIds: ['activite-3', 'activite-4', 'activite-5'],
  services: ['Accès internet et matériel informatique'],
  publicsSpecifiquementAdresses: ['Jeunes'],
}

const meta: Meta<typeof ApercuDeLaFusionPage> = {
  title: 'Pages/Lieux d’activité/Aperçu de la fusion',
  component: ApercuDeLaFusionPage,
}

export default meta

type Story = StoryObj<typeof ApercuDeLaFusionPage>

export const Nominal: Story = {
  name: 'Aperçu',
  args: {
    structureId: cible.id,
    mergeData: {
      mergeSource: source,
      mergeTarget: cible,
      mergeCommon: champsCommuns(source, cible),
    },
    choixDuLieu: (
      <div className="fr-border fr-border-radius--8 fr-p-8v fr-mb-6v">
        Lieu choisi : Espace numérique Exemple
      </div>
    ),
    validation: (
      <button type="button" className="fr-btn">
        Fusionner
      </button>
    ),
  },
}
