import {
  FormationsLabels,
  FraisACharge,
  Itinerances,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  PrisesEnChargeSpecifiques,
  PublicsSpecifiquementAdresses,
  Services,
  Typologies,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { VisibiliteCartographie } from '../../../domain/cartographie-nationale/visibilite-cartographie'
import { BanId } from '../../../domain/identifiants/ban-id'
import { NomUsage } from '../../../domain/identite-sirene'
import {
  adresseSaisie,
  courrielsSaisis,
  ficheAccesLibreSaisie,
  horairesSaisis,
  itineranceSaisie,
  localisationSaisie,
  modalitesAccesSaisies,
  pivotSaisi,
  presentationSaisie,
  sitesWebSaisis,
  telephoneSaisi,
  urlSaisie,
} from '../../../domain/saisie/saisie'
import type { ModificationLieu } from '../domain/modification-lieu'
import type { SaisieDeSection } from './modifier-la-fiche-du-lieu.validation'

type Saisie<Section extends SaisieDeSection['section']> = Extract<
  SaisieDeSection,
  { section: Section }
>

type Modification<Section extends SaisieDeSection['section']> = Extract<
  ModificationLieu,
  { _tag: Section }
>

const informationsGenerales = (
  saisie: Saisie<'InformationsGenerales'>,
): Modification<'InformationsGenerales'> => {
  const immatriculation = pivotSaisi(saisie.siret)

  return {
    _tag: 'InformationsGenerales',
    nom: Nom(saisie.nom),
    adresse: adresseSaisie(saisie.adresseBan, saisie.complementAdresse),
    localisation: localisationSaisie(saisie.adresseBan),
    banId: BanId.safe(saisie.adresseBan.id),
    itinerance: Itinerances(itineranceSaisie(saisie.lieuItinerant)),
    typologies: Typologies(saisie.typologies),
    pivot: immatriculation,
    nomUsage:
      immatriculation == null ? null : NomUsage.safe(saisie.nomUsage ?? ''),
  }
}

const visibiliteCartographie = (
  saisie: Saisie<'VisibiliteCartographie'>,
): Modification<'VisibiliteCartographie'> => ({
  _tag: 'VisibiliteCartographie',
  visibilite: VisibiliteCartographie(
    saisie.visiblePourCartographieNationale ? 'Publie' : 'NonPublie',
  ),
})

const informationsPratiques = (
  saisie: Saisie<'InformationsPratiques'>,
): Modification<'InformationsPratiques'> => ({
  _tag: 'InformationsPratiques',
  sitesWeb: sitesWebSaisis(saisie.siteWeb),
  ficheAccesLibre: ficheAccesLibreSaisie(saisie.ficheAccesLibre),
  priseRdv: urlSaisie(saisie.priseRdv),
  horaires: horairesSaisis(saisie.openingHours, saisie.horairesComment),
})

const description = (
  saisie: Saisie<'Description'>,
): Modification<'Description'> => ({
  _tag: 'Description',
  presentation: presentationSaisie(
    saisie.presentationResume,
    saisie.presentationDetail,
  ),
  formationsLabels: FormationsLabels(saisie.formationsLabels),
})

const servicesEtAccompagnement = (
  saisie: Saisie<'ServicesEtAccompagnement'>,
): Modification<'ServicesEtAccompagnement'> => ({
  _tag: 'ServicesEtAccompagnement',
  services: Services(saisie.services),
  modalitesAccompagnement: ModalitesAccompagnement(
    saisie.modalitesAccompagnement,
  ),
})

const modalitesAccesAuService = (
  saisie: Saisie<'ModalitesAccesAuService'>,
): Modification<'ModalitesAccesAuService'> => ({
  _tag: 'ModalitesAccesAuService',
  modalitesAcces: ModalitesAcces(modalitesAccesSaisies(saisie)),
  telephone: telephoneSaisi(saisie.parTelephone, saisie.numeroTelephone),
  courriels: courrielsSaisis(saisie.parMail, saisie.adresseMail),
  fraisACharge: FraisACharge(saisie.fraisACharge),
})

const typesDePublicsAccueillis = (
  saisie: Saisie<'TypesDePublicsAccueillis'>,
): Modification<'TypesDePublicsAccueillis'> => ({
  _tag: 'TypesDePublicsAccueillis',
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses(
    saisie.toutPublic ? [] : saisie.publicsSpecifiquementAdresses,
  ),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques(
    saisie.priseEnChargeSpecifique,
  ),
})

const parSection: {
  [Section in SaisieDeSection['section']]: (
    saisie: Saisie<Section>,
  ) => Modification<Section>
} = {
  InformationsGenerales: informationsGenerales,
  VisibiliteCartographie: visibiliteCartographie,
  InformationsPratiques: informationsPratiques,
  Description: description,
  ServicesEtAccompagnement: servicesEtAccompagnement,
  ModalitesAccesAuService: modalitesAccesAuService,
  TypesDePublicsAccueillis: typesDePublicsAccueillis,
}

export const depuisLaSaisie = <Section extends SaisieDeSection['section']>(
  saisie: Saisie<Section>,
): Modification<Section> => parSection[saisie.section](saisie)
