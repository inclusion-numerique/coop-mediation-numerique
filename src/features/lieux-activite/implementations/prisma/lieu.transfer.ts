import {
  Adresse,
  Contact,
  Courriel,
  DispositifProgrammesNationaux,
  FicheAccesLibre,
  FormationsLabels,
  FraisACharge,
  Itinerances,
  Localisation,
  ModalitesAcces,
  ModalitesAccompagnement,
  Nom,
  Pivot,
  PrisesEnChargeSpecifiques,
  PublicsSpecifiquementAdresses,
  Services,
  Telephone,
  Typologies,
  Url,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import { IdsCartographieNationale } from '../../domain/cartographie-nationale/ids-cartographie-nationale'
import {
  estPublie,
  VisibiliteCartographie,
} from '../../domain/cartographie-nationale/visibilite-cartographie'
import type { Fiche } from '../../domain/fiche'
import { BanId } from '../../domain/identifiants/ban-id'
import { LieuId } from '../../domain/identifiants/lieu-id'
import { UtilisateurId } from '../../domain/identifiants/utilisateur-id'
import { NomUsage } from '../../domain/identite-sirene'
import type { Lieu } from '../../domain/lieu'
import {
  type Reperage,
  reperageDuLieu,
} from '../../domain/registre/reperage-du-lieu'
import {
  Actif,
  type DerniereModification,
  ModificationInconnue,
  ModifieParSource,
  ModifieParUtilisateur,
  SourceCartographie,
  type Suppression,
  Supprime,
} from '../../domain/registre/tracabilite'
import {
  complementAdresseSaisi,
  horairesDeLaSource,
  labelsLibres,
  nonVide,
  presentationSaisie,
  siNonVide,
  siPresent,
} from '../../domain/saisie/saisie'
import type { LigneDuLieu, LigneDuLieuCoop } from './ligne-du-lieu.select'
import {
  ficheDuRegistre,
  reperageDeLInscription,
} from './registre/fiche-du-registre.transfer'
import { derniereModificationExterne } from './registre/modification-du-registre.transfer'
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
} from './vocabulaire.transfer'

const toSitesWeb = (siteWeb: readonly string[]): readonly Url[] =>
  siteWeb.map(Url.safe).filter((url): url is Url => url != null)

const toCourriels = (courriels: readonly string[]): readonly Courriel[] =>
  courriels
    .map(Courriel.safe)
    .filter((courriel): courriel is Courriel => courriel != null)

const toContact = (row: LigneDuLieuCoop): Contact => {
  const telephone = siNonVide(Telephone.safe)(row.telephone)
  const sitesWeb = toSitesWeb(row.siteWeb)
  const courriels = toCourriels(row.courriels)

  return Contact({
    ...(telephone == null ? {} : { telephone }),
    ...(courriels.length > 0 ? { courriels: [...courriels] } : {}),
    ...(sitesWeb.length > 0 ? { site_web: [...sitesWeb] } : {}),
  })
}

const toAdresse = (row: LigneDuLieuCoop): Adresse | null => {
  const codeInsee = nonVide(row.codeInsee)
  const complement = complementAdresseSaisi(row.complementAdresse)

  const candidate = {
    voie: row.adresse,
    commune: row.commune,
    code_postal: row.codePostal,
    ...(codeInsee == null ? {} : { code_insee: codeInsee }),
    ...(complement == null ? {} : { complement_adresse: complement }),
  }

  return Adresse.safe(candidate)
}

const toLocalisation = (row: LigneDuLieuCoop): Localisation | null => {
  // Stryker disable next-line ConditionalExpression,LogicalOperator: Localisation.safe rend aussi null sans coordonnée
  if (row.latitude == null || row.longitude == null) {
    return null
  }

  const candidate = { latitude: row.latitude, longitude: row.longitude }

  return Localisation.safe(candidate)
}

const toPivot = (row: LigneDuLieuCoop): Pivot | null =>
  siNonVide(Pivot.safe)(row.siret)

const toDerniereModificationCoop = (
  row: LigneDuLieuCoop,
): DerniereModification => {
  const source = nonVide(row.derniereModificationSource)
  if (source != null) {
    return ModifieParSource(row.modification, SourceCartographie(source))
  }

  return row.derniereModificationParId == null
    ? ModificationInconnue(row.modification)
    : ModifieParUtilisateur(
        row.modification,
        UtilisateurId(row.derniereModificationParId),
      )
}

const toDerniereModification = (row: LigneDuLieu): DerniereModification =>
  (row.inscriptionRegistre == null
    ? null
    : derniereModificationExterne(row.inscriptionRegistre, row.modification)) ??
  toDerniereModificationCoop(row)

const toSuppression = (row: LigneDuLieuCoop): Suppression =>
  row.suppression == null
    ? Actif
    : Supprime(
        row.suppression,
        row.suppressionParId == null
          ? null
          : UtilisateurId(row.suppressionParId),
      )

const toFiche = (row: LigneDuLieuCoop): Fiche => ({
  nom: Nom(row.nom),
  pivot: toPivot(row),
  adresse: toAdresse(row),
  localisation: toLocalisation(row),
  typologies: Typologies(traduites(row.typologies, typologie.versStandard)),
  contact: toContact(row),
  horaires: horairesDeLaSource(row.horaires),
  presentation: presentationSaisie(
    row.presentationResume,
    row.presentationDetail,
  ),
  services: Services(traduites(row.services, service.versStandard)),
  publicsSpecifiquementAdresses: PublicsSpecifiquementAdresses(
    traduites(
      row.publicsSpecifiquementAdresses,
      publicSpecifiquementAdresse.versStandard,
    ),
  ),
  priseEnChargeSpecifique: PrisesEnChargeSpecifiques(
    traduites(
      row.priseEnChargeSpecifique,
      priseEnChargeSpecifique.versStandard,
    ),
  ),
  modalitesAcces: ModalitesAcces(
    traduites(row.modalitesAcces, modaliteAcces.versStandard),
  ),
  fraisACharge: FraisACharge(
    traduites(row.fraisACharge, fraisACharge.versStandard),
  ),
  itinerance: Itinerances(traduites(row.itinerance, itinerance.versStandard)),
  dispositifProgrammesNationaux: DispositifProgrammesNationaux(
    traduites(
      row.dispositifProgrammesNationaux,
      dispositifProgrammeNational.versStandard,
    ),
  ),
  formationsLabels: FormationsLabels(
    traduites(row.formationsLabels, formationLabel.versStandard),
  ),
  autresFormationsLabels: labelsLibres(row.autresFormationsLabels),
  modalitesAccompagnement: ModalitesAccompagnement(
    traduites(row.modalitesAccompagnement, modaliteAccompagnement.versStandard),
  ),
  ficheAccesLibre: siPresent(FicheAccesLibre.safe)(row.ficheAccesLibre),
  priseRdv: siPresent(Url.safe)(row.priseRdv),
})

const reperageCoop = (row: LigneDuLieuCoop): Reperage => ({
  adresse: toAdresse(row),
  localisation: toLocalisation(row),
  banId: BanId.safe(row.banId ?? ''),
})

const reperageDeLaLigne = (row: LigneDuLieu): Reperage =>
  reperageDuLieu({
    coop: reperageCoop(row),
    registre:
      row.inscriptionRegistre == null
        ? null
        : reperageDeLInscription(
            row.inscriptionRegistre,
            row.inscriptionRegistre.position,
          ),
  })

const ficheDuLieu = (row: LigneDuLieu, reperage: Reperage): Fiche => {
  const coop = toFiche(row)

  return row.inscriptionRegistre == null
    ? coop
    : ficheDuRegistre(row.inscriptionRegistre, {
        pivot: coop.pivot,
        localisation: reperage.localisation,
        adresse: reperage.adresse,
      })
}

const enveloppe = (
  row: LigneDuLieuCoop,
  {
    visible,
    banId,
  }: { readonly visible: boolean; readonly banId: BanId | null },
) => ({
  id: LieuId(row.id),
  visibilite: VisibiliteCartographie(visible ? 'Publie' : 'NonPublie'),
  idsCartographieNationale: IdsCartographieNationale.safe(
    row.inscriptionRegistre?.structureCartographieNationaleId ?? '',
  ),
  banId,
  identiteSirene: {
    nomUsage: NomUsage.safe(row.nomUsage ?? ''),
    synchronisation: row.synchronisationSiret,
  },
  creation: {
    date: row.creation,
    par: row.creationParId == null ? null : UtilisateurId(row.creationParId),
  },
})

export const lieuCoopToDomain = (row: LigneDuLieuCoop): Lieu => {
  const { creation, ...reste } = enveloppe(row, {
    visible: row.visiblePourCartographieNationale,
    banId: reperageCoop(row).banId,
  })

  return {
    ...reste,
    fiche: toFiche(row),
    tracabilite: {
      creation,
      derniereModification: toDerniereModificationCoop(row),
      suppression: toSuppression(row),
    },
  }
}

export const lieuToDomain = (row: LigneDuLieu): Lieu => {
  const reperage = reperageDeLaLigne(row)
  const { creation, ...reste } = enveloppe(row, {
    visible:
      row.inscriptionRegistre?.visiblePourCartographieNationale ??
      row.visiblePourCartographieNationale,
    banId: reperage.banId,
  })

  return {
    ...reste,
    fiche: ficheDuLieu(row, reperage),
    tracabilite: {
      creation,
      derniereModification: toDerniereModification(row),
      suppression: toSuppression(row),
    },
  }
}

const fromPivot = (pivot: Pivot | null) => ({
  siret: pivot,
})

export const fromAdresse = (adresse: Adresse | null) => ({
  adresse: adresse?.voie ?? '',
  commune: adresse?.commune ?? '',
  codePostal: adresse?.code_postal ?? '',
  codeInsee: adresse?.code_insee ?? null,
  complementAdresse: adresse?.complement_adresse ?? null,
})

const fromDerniereModification = (modification: DerniereModification) => ({
  modification: modification.date,
  derniereModificationParId:
    modification._tag === 'ParUtilisateur' ? modification.par : null,
  derniereModificationSource:
    modification._tag === 'ParSource' ? modification.source : null,
})

const fromSuppression = (suppression: Suppression) => ({
  suppression: suppression._tag === 'Supprime' ? suppression.date : null,
  suppressionParId: suppression._tag === 'Supprime' ? suppression.par : null,
})

export const lieuFromDomain = ({
  id,
  fiche,
  visibilite,
  banId,
  identiteSirene,
  tracabilite,
}: Lieu) => ({
  id,
  nom: fiche.nom,
  ...fromPivot(fiche.pivot),
  ...fromAdresse(fiche.adresse),
  latitude: fiche.localisation?.latitude ?? null,
  longitude: fiche.localisation?.longitude ?? null,
  banId,
  telephone: fiche.contact.telephone ?? null,
  courriels: [...(fiche.contact.courriels ?? [])],
  siteWeb: [...(fiche.contact.site_web ?? [])],
  horaires: fiche.horaires,
  presentationResume: fiche.presentation?.resume ?? null,
  presentationDetail: fiche.presentation?.detail ?? null,
  ficheAccesLibre: fiche.ficheAccesLibre,
  priseRdv: fiche.priseRdv,
  autresFormationsLabels: [...fiche.autresFormationsLabels],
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
  dispositifProgrammesNationaux: traduites(
    fiche.dispositifProgrammesNationaux,
    dispositifProgrammeNational.versCoop,
  ),
  formationsLabels: traduites(fiche.formationsLabels, formationLabel.versCoop),
  modalitesAccompagnement: traduites(
    fiche.modalitesAccompagnement,
    modaliteAccompagnement.versCoop,
  ),
  visiblePourCartographieNationale: estPublie(visibilite),
  nomUsage: identiteSirene.nomUsage,
  synchronisationSiret: identiteSirene.synchronisation,
  creation: tracabilite.creation.date,
  creationParId: tracabilite.creation.par,
  ...fromDerniereModification(tracabilite.derniereModification),
  ...fromSuppression(tracabilite.suppression),
})
