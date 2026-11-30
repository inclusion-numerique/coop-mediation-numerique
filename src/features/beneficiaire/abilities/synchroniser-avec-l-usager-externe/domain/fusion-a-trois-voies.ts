import { effectiveTrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import type {
  ChampsPartages,
  DonneesDeLaFiche,
  FicheLiee,
  Residence,
  UsagerModifie,
} from './champs-partages'

export type Comparaison<T> = (premier: T, second: T) => boolean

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
}: {
  readonly reference: T | null
  readonly recu: T | null
  readonly coop: T | null
  readonly rdvPlusRecent: boolean
  readonly memes: Comparaison<T>
}): T | null => {
  if (
    recu === null ||
    egaux(recu, reference, memes) ||
    egaux(recu, coop, memes)
  ) {
    return null
  }

  return coop === null || egaux(coop, reference, memes) || rdvPlusRecent
    ? recu
    : null
}

export const memeResidence = (premiere: Residence, seconde: Residence) =>
  premiere.adresse === seconde.adresse &&
  (premiere.commune?.codeInsee ?? null) === (seconde.commune?.codeInsee ?? null)

const rdvPlusRecentQue = (usager: UsagerModifie, fiche: FicheLiee): boolean =>
  usager.modifieLe !== null &&
  usager.modifieLe.getTime() > fiche.modifieeLe.getTime()

const retenir =
  (usager: UsagerModifie, fiche: FicheLiee) =>
  <T>(
    lire: (champs: ChampsPartages) => T | null,
    memes: Comparaison<T>,
  ): T | null =>
    valeurRetenue<T>({
      reference: lire(usager.reference),
      recu: lire(usager.recu),
      coop: lire(fiche.champs),
      rdvPlusRecent: rdvPlusRecentQue(usager, fiche),
      memes,
    })

export const donneesRetenues = ({
  usager,
  fiche,
  maintenant,
}: {
  readonly usager: UsagerModifie
  readonly fiche: FicheLiee
  readonly maintenant: Date
}): {
  readonly donnees: DonneesDeLaFiche
  readonly residence: Residence | null
} => {
  const retenu = retenir(usager, fiche)
  const prenom = retenu(({ prenom }) => prenom, identiques)
  const nom = retenu(({ nom }) => nom, identiques)
  const telephone = usager.estUnProche
    ? null
    : retenu(({ telephone }) => telephone, identiques)
  const email = usager.estUnProche
    ? null
    : retenu(({ email }) => email, identiques)
  const anneeNaissance = retenu(
    ({ anneeNaissance }) => anneeNaissance,
    identiques,
  )

  return {
    donnees: {
      ...(prenom === null ? {} : { prenom }),
      ...(nom === null ? {} : { nom }),
      ...(telephone === null ? {} : { telephone, pasDeTelephone: false }),
      ...(email === null ? {} : { email }),
      ...(anneeNaissance === null
        ? {}
        : {
            anneeNaissance,
            trancheAge: effectiveTrancheAge(anneeNaissance, null, maintenant),
          }),
    },
    residence: retenu(({ residence }) => residence, memeResidence),
  }
}
