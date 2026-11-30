import type { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import type {
  ChampPartage,
  DonneesDeLaFiche,
} from '@/features/beneficiaire/domain/champs-partages'
import {
  type Comparaison,
  donneesRetenues,
  egaux,
  identiques,
  memeNom,
  memeResidence,
} from '@/features/beneficiaire/domain/fusion-a-trois-voies'
import { avecLaCommuneDeLaResidence } from '@/features/beneficiaire/domain/residence-complete'
import {
  type EchecTechnique,
  type Result,
  reunir,
  success,
} from '@/libraries/result'
import type {
  FicheAAligner,
  ReleveDAlignement,
  UsagerPourAlignement,
} from './alignement'
import type { AlignerLesFichesLieesPorts } from './ports'

const champsPartages: readonly ChampPartage[] = [
  'prenom',
  'nom',
  'telephone',
  'email',
  'anneeNaissance',
  'residence',
]

const comparaisonDuChamp = (champ: ChampPartage): Comparaison<unknown> =>
  champ === 'prenom' || champ === 'nom'
    ? (premier, second) =>
        typeof premier === 'string' &&
        typeof second === 'string' &&
        memeNom(premier, second)
    : identiques

const champsEnvoyesARdv = champsPartages.filter(
  (champ) => champ !== 'anneeNaissance',
)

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

const champsDesDonnees = (donnees: DonneesDeLaFiche): readonly ChampPartage[] =>
  champsPartages.filter((champ) => donnees[champ] !== undefined)

const ecartsVersRdv = (
  fiche: FicheAAligner,
  usager: UsagerPourAlignement,
): readonly ChampPartage[] =>
  champsEnvoyesARdv.filter((champ) => {
    if (usager.estUnProche && (champ === 'telephone' || champ === 'email'))
      return false
    const coop = fiche.champs[champ]
    return champ === 'residence'
      ? fiche.champs.residence !== null &&
          !egaux(fiche.champs.residence, usager.champs.residence, memeResidence)
      : coop !== null &&
          !egaux<unknown>(coop, usager.champs[champ], comparaisonDuChamp(champ))
  })

const alignerUneFiche = (
  fiche: FicheAAligner,
  usager: UsagerPourAlignement,
  maintenant: Date,
): Alignement => {
  if (fiche.modifieeLe.getTime() > usager.luLe.getTime()) {
    return { ...sansEcart, versRdv: ecartsVersRdv(fiche, usager) }
  }

  const donnees = donneesRetenues({
    usager: {
      rdvUserId: usager.rdvUserId,
      estUnProche: usager.estUnProche,
      reference: fiche.champs,
      recu: usager.champs,
      modifieLe: null,
    },
    fiche,
    maintenant,
  })

  return { donnees, versLaCoop: champsDesDonnees(donnees), versRdv: [] }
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

      const ecritures = reunir(
        await Promise.all(
          alignements.map(({ fiche, alignement }) => ecrire(fiche, alignement)),
        ),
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
