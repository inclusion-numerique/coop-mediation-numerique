import {
  type Adresse,
  type Courriel,
  type FicheAccesLibre,
  type FormationsLabels,
  type FraisACharge,
  type Horaires,
  type Itinerances,
  type Localisation,
  type ModalitesAcces,
  type ModalitesAccompagnement,
  type Nom,
  type Pivot,
  type Presentation,
  type PrisesEnChargeSpecifiques,
  type PublicsSpecifiquementAdresses,
  type Services,
  type Telephone,
  type Typologies,
  type Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { VisibiliteCartographie } from '../../../domain/cartographie-nationale/visibilite-cartographie'
import type { BanId } from '../../../domain/identifiants/ban-id'
import type { NomUsage } from '../../../domain/identite-sirene'
import type { SectionDeLaFiche } from '../../../domain/section-de-la-fiche'

export type ModificationLieu =
  | {
      readonly _tag: 'InformationsGenerales'
      readonly nom: Nom
      readonly adresse: Adresse | null
      readonly localisation: Localisation | null
      readonly banId: BanId | null
      readonly itinerance: Itinerances
      readonly typologies: Typologies
      readonly pivot: Pivot | null
      readonly nomUsage: NomUsage | null
    }
  | {
      readonly _tag: 'VisibiliteCartographie'
      readonly visibilite: VisibiliteCartographie
    }
  | {
      readonly _tag: 'InformationsPratiques'
      readonly sitesWeb: readonly Url[]
      readonly ficheAccesLibre: FicheAccesLibre | null
      readonly priseRdv: Url | null
      readonly horaires: Horaires | null
    }
  | {
      readonly _tag: 'Description'
      readonly presentation: Presentation | null
      readonly formationsLabels: FormationsLabels
    }
  | {
      readonly _tag: 'ServicesEtAccompagnement'
      readonly services: Services
      readonly modalitesAccompagnement: ModalitesAccompagnement
    }
  | {
      readonly _tag: 'ModalitesAccesAuService'
      readonly modalitesAcces: ModalitesAcces
      readonly telephone: Telephone | null
      readonly courriels: readonly Courriel[]
      readonly fraisACharge: FraisACharge
    }
  | {
      readonly _tag: 'TypesDePublicsAccueillis'
      readonly publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses
      readonly priseEnChargeSpecifique: PrisesEnChargeSpecifiques
    }

export type Modification<Section extends SectionDeLaFiche['_tag']> = Extract<
  ModificationLieu,
  { _tag: Section }
>
