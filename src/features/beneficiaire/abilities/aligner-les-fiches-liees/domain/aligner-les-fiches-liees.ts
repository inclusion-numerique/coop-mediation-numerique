import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  ChampPartage,
  ChampsPartages,
  DonneesDeLaFiche,
} from '@/features/beneficiaire/domain/champs-partages'
import {
  type Comparaison,
  egaux,
  type Fiabilite,
  identiques,
  memeNom,
  memeResidence,
  nomFiable,
  toujoursFiable,
} from '@/features/beneficiaire/domain/fusion-a-trois-voies'
import { estUnUsagerSupprime } from '@/features/beneficiaire/domain/nom-altere'
import { avecLaCommuneDeLaResidence } from '@/features/beneficiaire/domain/residence-complete'
import { effectiveTrancheAge } from '@/features/beneficiaire/domain/tranche-age'
import { type EchecTechnique, type Result, success } from '@/libraries/result'
import type {
  FicheAAligner,
  ReleveDAlignement,
  UsagerPourAlignement,
} from './alignement'
import type { AlignerLesFichesLieesPorts } from './ports'

const aucunChamp: Readonly<Record<ChampPartage, number>> = {
  prenom: 0,
  nom: 0,
  telephone: 0,
  email: 0,
  anneeNaissance: 0,
  residence: 0,
}

const releveVide: ReleveDAlignement = {
  fiches: 0,
  fichesModifiees: 0,
  versLaCoop: aucunChamp,
  versRdv: aucunChamp,
}

type Alignement = {
  readonly donnees: DonneesDeLaFiche
  readonly versLaCoop: readonly ChampPartage[]
  readonly versRdv: readonly ChampPartage[]
}

const sansEcart: Alignement = { donnees: {}, versLaCoop: [], versRdv: [] }

type Ecart<T> = {
  readonly coop: T | null
  readonly rdv: T | null
  readonly memes: Comparaison<T>
  readonly fiable: Fiabilite<T>
}

const rattrapable = <T>({ coop, rdv, fiable }: Ecart<T>): T | null =>
  rdv !== null && fiable(rdv) && (coop === null || !fiable(coop)) ? rdv : null

const partiraVersRdv = <T>({ coop, rdv, memes, fiable }: Ecart<T>): boolean =>
  coop !== null && fiable(coop) && !egaux(coop, rdv, memes)

const ecarts = (
  fiche: ChampsPartages,
  usager: ChampsPartages,
  estUnProche: boolean,
) => ({
  prenom: {
    coop: fiche.prenom,
    rdv: usager.prenom,
    memes: memeNom,
    fiable: nomFiable,
  },
  nom: { coop: fiche.nom, rdv: usager.nom, memes: memeNom, fiable: nomFiable },
  telephone: {
    coop: fiche.telephone,
    rdv: estUnProche ? null : usager.telephone,
    memes: identiques,
    fiable: toujoursFiable,
  },
  email: {
    coop: fiche.email,
    rdv: estUnProche ? null : usager.email,
    memes: identiques,
    fiable: toujoursFiable,
  },
  anneeNaissance: {
    coop: fiche.anneeNaissance,
    rdv: usager.anneeNaissance,
    memes: identiques,
    fiable: toujoursFiable,
  },
  residence: {
    coop: fiche.residence,
    rdv: usager.residence,
    memes: memeResidence,
    fiable: toujoursFiable,
  },
})

const champsVersRdv = (
  ecartsDeLaFiche: ReturnType<typeof ecarts>,
  estUnProche: boolean,
): readonly ChampPartage[] => [
  ...(partiraVersRdv(ecartsDeLaFiche.prenom) ? ['prenom' as const] : []),
  ...(partiraVersRdv(ecartsDeLaFiche.nom) ? ['nom' as const] : []),
  ...(!estUnProche && partiraVersRdv(ecartsDeLaFiche.telephone)
    ? ['telephone' as const]
    : []),
  ...(!estUnProche && partiraVersRdv(ecartsDeLaFiche.email)
    ? ['email' as const]
    : []),
  ...(partiraVersRdv(ecartsDeLaFiche.residence) ? ['residence' as const] : []),
]

const alignerUneFiche = (
  fiche: FicheAAligner,
  usager: UsagerPourAlignement,
  maintenant: Date,
): Alignement => {
  if (estUnUsagerSupprime(fiche.champs)) {
    return sansEcart
  }

  const ecartsDeLaFiche = ecarts(
    fiche.champs,
    usager.champs,
    usager.estUnProche,
  )
  const prenom = rattrapable(ecartsDeLaFiche.prenom)
  const nom = rattrapable(ecartsDeLaFiche.nom)
  const telephone = rattrapable(ecartsDeLaFiche.telephone)
  const email = rattrapable(ecartsDeLaFiche.email)
  const anneeNaissance = rattrapable(ecartsDeLaFiche.anneeNaissance)
  const residence = rattrapable(ecartsDeLaFiche.residence)

  const donnees: DonneesDeLaFiche = {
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

  return {
    donnees,
    versLaCoop: [
      ...(prenom === null ? [] : ['prenom' as const]),
      ...(nom === null ? [] : ['nom' as const]),
      ...(telephone === null ? [] : ['telephone' as const]),
      ...(email === null ? [] : ['email' as const]),
      ...(anneeNaissance === null ? [] : ['anneeNaissance' as const]),
      ...(residence === null ? [] : ['residence' as const]),
    ],
    versRdv: champsVersRdv(ecartsDeLaFiche, usager.estUnProche),
  }
}

const compter = (
  compteurs: Readonly<Record<ChampPartage, number>>,
  champs: readonly ChampPartage[],
): Readonly<Record<ChampPartage, number>> =>
  champs.reduce(
    (acquis, champ) => ({ ...acquis, [champ]: acquis[champ] + 1 }),
    compteurs,
  )

const cumuler = (
  releve: ReleveDAlignement,
  alignements: readonly Alignement[],
): ReleveDAlignement =>
  alignements.reduce(
    (acquis, alignement) => ({
      fiches: acquis.fiches + 1,
      fichesModifiees:
        acquis.fichesModifiees + (alignement.versLaCoop.length > 0 ? 1 : 0),
      versLaCoop: compter(acquis.versLaCoop, alignement.versLaCoop),
      versRdv: compter(acquis.versRdv, alignement.versRdv),
    }),
    releve,
  )

export const alignerLesFichesLiees =
  ({
    lireUnePageDeFiches,
    lireLesUsagers,
    mettreAJourLaFiche,
    communeDeLAdresse,
  }: AlignerLesFichesLieesPorts) =>
  async ({
    simuler,
    taille,
    maintenant,
  }: {
    readonly simuler: boolean
    readonly taille: number
    readonly maintenant: Date
  }): Promise<Result<ReleveDAlignement, EchecTechnique>> => {
    const ecrire = async (
      fiche: FicheAAligner,
      alignement: Alignement,
    ): Promise<Result<void, EchecTechnique>> => {
      if (simuler || alignement.versLaCoop.length === 0)
        return success(undefined)
      const donnees = await avecLaCommuneDeLaResidence(communeDeLAdresse)(
        alignement.donnees,
      )
      if (!donnees.success) return donnees
      return mettreAJourLaFiche({
        id: fiche.id,
        donnees: donnees.data,
        maintenant,
      })
    }

    const page = async (
      apres: BeneficiaireId | null,
      releve: ReleveDAlignement,
    ): Promise<Result<ReleveDAlignement, EchecTechnique>> => {
      const fiches = await lireUnePageDeFiches({ apres, taille, maintenant })
      if (!fiches.success) return fiches

      const usagers = await lireLesUsagers({
        rdvUserIds: fiches.data.map(({ rdvUserId }) => rdvUserId),
        maintenant,
      })
      if (!usagers.success) return usagers

      const parId = new Map(
        usagers.data.map((usager) => [usager.rdvUserId, usager]),
      )

      const alignements = fiches.data.map((fiche) => {
        const usager = parId.get(fiche.rdvUserId)
        return {
          fiche,
          alignement:
            usager === undefined
              ? sansEcart
              : alignerUneFiche(fiche, usager, maintenant),
        }
      })

      const ecritures = await alignements.reduce<
        Promise<Result<void, EchecTechnique>>
      >(
        async (precedentes, { fiche, alignement }) => {
          const acquises = await precedentes
          return acquises.success ? ecrire(fiche, alignement) : acquises
        },
        Promise.resolve(success(undefined)),
      )
      if (!ecritures.success) return ecritures

      const cumule = cumuler(
        releve,
        alignements.map(({ alignement }) => alignement),
      )
      const derniere = fiches.data.at(-1)

      return fiches.data.length < taille || derniere === undefined
        ? success(cumule)
        : page(derniere.id, cumule)
    }

    return page(null, releveVide)
  }
