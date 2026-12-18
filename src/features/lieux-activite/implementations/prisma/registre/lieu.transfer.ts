import type { Contact } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { serialiserIdsCartographieNationale } from '../../../domain/cartographie-nationale/ids-cartographie-nationale'
import { estPublie } from '../../../domain/cartographie-nationale/visibilite-cartographie'
import type { Lieu } from '../../../domain/lieu'
import {
  formationLabel,
  fraisACharge,
  itinerance,
  modaliteAcces,
  modaliteAccompagnement,
  priseEnChargeSpecifique,
  publicSpecifiquementAdresse,
  service,
  traduites,
  typologie,
} from '../vocabulaire.transfer'
import type { LigneDuRegistre } from './ligne-du-registre.payload'

const SEPARATEUR_LISTE = '|'

const contactDuRegistre = (contact: Contact) => {
  const courriels = contact.courriels ?? []
  const sitesWeb = contact.site_web ?? []

  return {
    ...(contact.telephone == null ? {} : { telephone: contact.telephone }),
    ...(courriels.length === 0
      ? {}
      : { courriels: { email: courriels.join(SEPARATEUR_LISTE) } }),
    ...(sitesWeb.length === 0
      ? {}
      : { site_web: sitesWeb.join(SEPARATEUR_LISTE) }),
  }
}

const siretDeclare = (lieu: Lieu): string | null => lieu.fiche.pivot

export type ColonnesDuRegistre = Pick<
  LigneDuRegistre,
  | 'nom'
  | 'nomUsage'
  | 'complementAdresse'
  | 'visiblePourCartographieNationale'
  | 'ficheAccesLibre'
  | 'priseRdv'
  | 'horaires'
  | 'presentationResume'
  | 'presentationDetail'
  | 'siretALEnrichissement'
  | 'structureCartographieNationaleId'
  | 'typologies'
  | 'services'
  | 'publicsSpecifiquementAdresses'
  | 'priseEnChargeSpecifique'
  | 'modalitesAcces'
  | 'fraisACharge'
  | 'itinerance'
  | 'formationsLabels'
  | 'modalitesAccompagnement'
> & { readonly contact: ReturnType<typeof contactDuRegistre> }

export const lieuVersRegistre = (lieu: Lieu): ColonnesDuRegistre => {
  const { fiche, visibilite, idsCartographieNationale, identiteSirene } = lieu

  return {
    nom: fiche.nom,
    nomUsage: identiteSirene.nomUsage,
    complementAdresse: fiche.adresse?.complement_adresse ?? null,
    visiblePourCartographieNationale: estPublie(visibilite),
    ficheAccesLibre: fiche.ficheAccesLibre,
    priseRdv: fiche.priseRdv,
    horaires: fiche.horaires,
    presentationResume: fiche.presentation?.resume ?? null,
    presentationDetail: fiche.presentation?.detail ?? null,
    contact: contactDuRegistre(fiche.contact),
    siretALEnrichissement: siretDeclare(lieu),
    structureCartographieNationaleId:
      idsCartographieNationale == null
        ? null
        : serialiserIdsCartographieNationale(idsCartographieNationale),
    typologies: traduites(fiche.typologies, typologie.versCoop),
    services: traduites(fiche.services, service.versCoop),
    publicsSpecifiquementAdresses: traduites(
      fiche.publicsSpecifiquementAdresses,
      publicSpecifiquementAdresse.versCoop,
    ),
    priseEnChargeSpecifique: traduites(
      fiche.priseEnChargeSpecifique,
      priseEnChargeSpecifique.versCoop,
    ),
    modalitesAcces: traduites(fiche.modalitesAcces, modaliteAcces.versCoop),
    fraisACharge: traduites(fiche.fraisACharge, fraisACharge.versCoop),
    itinerance: traduites(fiche.itinerance, itinerance.versCoop),
    formationsLabels: traduites(
      fiche.formationsLabels,
      formationLabel.versCoop,
    ),
    modalitesAccompagnement: traduites(
      fiche.modalitesAccompagnement,
      modaliteAccompagnement.versCoop,
    ),
  }
}
