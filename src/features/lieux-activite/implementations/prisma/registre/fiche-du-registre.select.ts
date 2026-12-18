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
import type { Prisma } from '@/generated/prisma/client'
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
import {
  dispositifProgrammeNational,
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
import { contactDuRegistre } from './contact-du-registre.transfer'

export const inscriptionPourLaFiche = {
  select: {
    nom: true,
    nomUsage: true,
    complementAdresse: true,
    visiblePourCartographieNationale: true,
    ficheAccesLibre: true,
    priseRdv: true,
    horaires: true,
    presentationResume: true,
    presentationDetail: true,
    siretALEnrichissement: true,
    structureCartographieNationaleId: true,
    contact: true,
    typologies: true,
    services: true,
    publicsSpecifiquementAdresses: true,
    priseEnChargeSpecifique: true,
    modalitesAcces: true,
    fraisACharge: true,
    itinerance: true,
    dispositifProgrammesNationaux: true,
    formationsLabels: true,
    autresFormationsLabels: true,
    modalitesAccompagnement: true,
    source: true,
    updatedAtCarto: true,
    updatedAtCoop: true,
    updatedAtMin: true,
    adresse: {
      select: {
        id: true,
        clefInterop: true,
        codePostal: true,
        codeInsee: true,
        nomCommune: true,
        nomVoie: true,
        numeroVoie: true,
        repetition: true,
        codeBan: true,
      },
    },
  },
} satisfies Prisma.LieuInclusionRegistreMainDefaultArgs

export type InscriptionPourLaFiche = Prisma.LieuInclusionRegistreMainGetPayload<
  typeof inscriptionPourLaFiche
>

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

const offreDuRegistre = (inscription: InscriptionPourLaFiche) => ({
  services: Services(traduites(inscription.services, service.versStandard)),
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses(
    traduites(
      inscription.publicsSpecifiquementAdresses,
      publicSpecifiquementAdresse.versStandard,
    ),
  ),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques(
    traduites(
      inscription.priseEnChargeSpecifique,
      priseEnChargeSpecifique.versStandard,
    ),
  ),
  modalitesAcces: ModalitesAcces(
    traduites(inscription.modalitesAcces, modaliteAcces.versStandard),
  ),
  fraisACharge: FraisACharge(
    traduites(inscription.fraisACharge, fraisACharge.versStandard),
  ),
  itinerance: Itinerances(
    traduites(inscription.itinerance, itinerance.versStandard),
  ),
  dispositifProgrammesNationaux: DispositifProgrammesNationaux(
    traduites(
      inscription.dispositifProgrammesNationaux,
      dispositifProgrammeNational.versStandard,
    ),
  ),
  formationsLabels: FormationsLabels(
    traduites(inscription.formationsLabels, formationLabel.versStandard),
  ),
  modalitesAccompagnement: ModalitesAccompagnement(
    traduites(
      inscription.modalitesAccompagnement,
      modaliteAccompagnement.versStandard,
    ),
  ),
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
    traduites(inscription.typologies, typologie.versStandard),
  ),
  contact: contactDuRegistre(inscription.contact),
  horaires: horairesDeLaSource(inscription.horaires),
  presentation: presentationSaisie(
    inscription.presentationResume,
    inscription.presentationDetail,
  ),
  ...offreDuRegistre(inscription),
  autresFormationsLabels: labelsLibres(inscription.autresFormationsLabels),
  ficheAccesLibre: ficheAccesLibreSaisie(inscription.ficheAccesLibre),
  priseRdv: urlSaisie(inscription.priseRdv),
})
