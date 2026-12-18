import {
  Adresse,
  DispositifProgrammesNationaux,
  FormationsLabels,
  FraisACharge,
  Itinerances,
  type Localisation,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  PrisesEnChargeSpecifiques,
  PublicsSpecifiquementAdresses,
  Services,
  Typologies,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { Fiche } from '../../../domain/fiche'
import { BanId } from '../../../domain/identifiants/ban-id'
import type { Reperage } from '../../../domain/registre/reperage-du-lieu'
import { voieDuRegistre } from '../../../domain/registre/voie-du-registre'
import {
  complementAdresseSaisi,
  ficheAccesLibreSaisie,
  horairesDeLaSource,
  labelsLibres,
  presentationSaisie,
  urlSaisie,
} from '../../../domain/saisie/saisie'
import * as vocabulaire from '../vocabulaire.transfer'
import { contactDuRegistre } from './contact-du-registre.transfer'
import type { InscriptionPourLaFiche } from './fiche-du-registre.select'

export type InscriptionLocalisee = InscriptionPourLaFiche & {
  readonly position: Localisation | null
}

export const adresseDeLInscription = (
  inscription: InscriptionPourLaFiche,
): Adresse | null => {
  const { adresse, complementAdresse } = inscription

  if (adresse == null) {
    return null
  }

  const complement = complementAdresseSaisi(complementAdresse)
  const candidate = {
    voie: voieDuRegistre(adresse),
    commune: adresse.nomCommune,
    code_postal: adresse.codePostal,
    code_insee: adresse.codeInsee,
    ...(complement == null ? {} : { complement_adresse: complement }),
  }

  return Adresse.safe(candidate)
}

export const reperageDeLInscription = (
  inscription: InscriptionPourLaFiche,
  position: Localisation | null,
): Reperage => ({
  adresse: adresseDeLInscription(inscription),
  localisation: position,
  banId: BanId.safe(inscription.adresse?.clefInterop ?? ''),
})

export const ficheDuRegistre = (
  inscription: InscriptionPourLaFiche,
  horsDuRegistre: Pick<Fiche, 'pivot' | 'localisation' | 'adresse'>,
): Fiche => ({
  nom: Nom(inscription.nom),
  pivot: horsDuRegistre.pivot,
  adresse: horsDuRegistre.adresse,
  localisation: horsDuRegistre.localisation,
  typologies: Typologies(
    vocabulaire.traduites(
      inscription.typologies,
      vocabulaire.typologie.versStandard,
    ),
  ),
  contact: contactDuRegistre(inscription.contact),
  horaires: horairesDeLaSource(inscription.horaires),
  presentation: presentationSaisie(
    inscription.presentationResume,
    inscription.presentationDetail,
  ),
  services: Services(
    vocabulaire.traduites(
      inscription.services,
      vocabulaire.service.versStandard,
    ),
  ),
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses(
    vocabulaire.traduites(
      inscription.publicsSpecifiquementAdresses,
      vocabulaire.publicSpecifiquementAdresse.versStandard,
    ),
  ),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques(
    vocabulaire.traduites(
      inscription.priseEnChargeSpecifique,
      vocabulaire.priseEnChargeSpecifique.versStandard,
    ),
  ),
  modalitesAcces: ModalitesAcces(
    vocabulaire.traduites(
      inscription.modalitesAcces,
      vocabulaire.modaliteAcces.versStandard,
    ),
  ),
  fraisACharge: FraisACharge(
    vocabulaire.traduites(
      inscription.fraisACharge,
      vocabulaire.fraisACharge.versStandard,
    ),
  ),
  itinerance: Itinerances(
    vocabulaire.traduites(
      inscription.itinerance,
      vocabulaire.itinerance.versStandard,
    ),
  ),
  dispositifProgrammesNationaux: DispositifProgrammesNationaux(
    vocabulaire.traduites(
      inscription.dispositifProgrammesNationaux,
      vocabulaire.dispositifProgrammeNational.versStandard,
    ),
  ),
  formationsLabels: FormationsLabels(
    vocabulaire.traduites(
      inscription.formationsLabels,
      vocabulaire.formationLabel.versStandard,
    ),
  ),
  autresFormationsLabels: labelsLibres(inscription.autresFormationsLabels),
  modalitesAccompagnement: ModalitesAccompagnement(
    vocabulaire.traduites(
      inscription.modalitesAccompagnement,
      vocabulaire.modaliteAccompagnement.versStandard,
    ),
  ),
  ficheAccesLibre: ficheAccesLibreSaisie(inscription.ficheAccesLibre),
  priseRdv: urlSaisie(inscription.priseRdv),
})
