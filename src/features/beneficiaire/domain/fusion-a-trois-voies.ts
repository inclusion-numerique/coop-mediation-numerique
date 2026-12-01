import { egauxSansAccent } from '@/libraries/texte'
import type {
  ChampsPartages,
  DonneesDeLaFiche,
  FicheLiee,
  Residence,
  UsagerModifie,
} from './champs-partages'
import type { Nom } from './nom'
import { estUnNomAltere, estUnUsagerSupprime } from './nom-altere'
import type { Prenom } from './prenom'
import { effectiveTrancheAge } from './tranche-age'

export type Comparaison<T> = (premier: T, second: T) => boolean

export type Fiabilite<T> = (valeur: T) => boolean

export const toujoursFiable = (): boolean => true

export const nomFiable = (nom: Nom | Prenom): boolean => !estUnNomAltere(nom)

export const memeNom = (premier: string, second: string): boolean =>
  egauxSansAccent(premier, second)

export const identiques = <T>(premier: T, second: T): boolean =>
  premier === second

export const egaux = <T>(
  premier: T | null,
  second: T | null,
  memes: Comparaison<T>,
): boolean =>
  premier === null || second === null
    ? premier === second
    : memes(premier, second)

export const valeurRetenue = <T>({
  reference,
  recu,
  coop,
  rdvPlusRecent,
  memes,
  fiable,
}: {
  readonly reference: T | null
  readonly recu: T | null
  readonly coop: T | null
  readonly rdvPlusRecent: boolean
  readonly memes: Comparaison<T>
  readonly fiable: Fiabilite<T>
}): T | null => {
  if (
    recu === null ||
    !fiable(recu) ||
    egaux(recu, reference, memes) ||
    egaux(recu, coop, memes)
  ) {
    return null
  }

  return coop === null ||
    !fiable(coop) ||
    egaux(coop, reference, memes) ||
    rdvPlusRecent
    ? recu
    : null
}

export const memeResidence = (premiere: Residence, seconde: Residence) =>
  premiere.adresse === seconde.adresse &&
  (premiere.commune === null ||
    seconde.commune === null ||
    premiere.commune.codeInsee === seconde.commune.codeInsee)

const rdvPlusRecentQue = (usager: UsagerModifie, fiche: FicheLiee): boolean =>
  usager.modifieLe !== null &&
  usager.modifieLe.getTime() > fiche.modifieeLe.getTime()

const retenir =
  (usager: UsagerModifie, fiche: FicheLiee) =>
  <T>(
    lire: (champs: ChampsPartages) => T | null,
    memes: Comparaison<T>,
    fiable: Fiabilite<T>,
  ): T | null =>
    valeurRetenue<T>({
      reference: lire(usager.reference),
      recu: lire(usager.recu),
      coop: lire(fiche.champs),
      rdvPlusRecent: rdvPlusRecentQue(usager, fiche),
      memes,
      fiable,
    })

export const donneesRetenues = ({
  usager,
  fiche,
  maintenant,
}: {
  readonly usager: UsagerModifie
  readonly fiche: FicheLiee
  readonly maintenant: Date
}): DonneesDeLaFiche => {
  if (estUnUsagerSupprime(fiche.champs)) {
    return {}
  }

  const retenu = retenir(usager, fiche)
  const prenom = retenu(({ prenom }) => prenom, memeNom, nomFiable)
  const nom = retenu(({ nom }) => nom, memeNom, nomFiable)
  const telephone = usager.estUnProche
    ? null
    : retenu(({ telephone }) => telephone, identiques, toujoursFiable)
  const email = usager.estUnProche
    ? null
    : retenu(({ email }) => email, identiques, toujoursFiable)
  const anneeNaissance = retenu(
    ({ anneeNaissance }) => anneeNaissance,
    identiques,
    toujoursFiable,
  )

  const residence = retenu(
    ({ residence }) => residence,
    memeResidence,
    toujoursFiable,
  )

  return {
    ...(prenom === null ? {} : { prenom }),
    ...(nom === null ? {} : { nom }),
    ...(telephone === null ? {} : { telephone }),
    ...(email === null ? {} : { email }),
    ...(anneeNaissance === null
      ? {}
      : {
          anneeNaissance,
          trancheAge: effectiveTrancheAge(anneeNaissance, null, maintenant),
        }),
    ...(residence === null ? {} : { residence }),
  }
}
