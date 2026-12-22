import {
  type ChampATrancher,
  type ChoixDesDifferences,
  type Difference,
  estATrancher,
  type LieuCompare,
} from '../../../domain/differences'
import type { UtilisateurId } from '../../../domain/identifiants/utilisateur-id'
import type { Lieu } from '../../../domain/lieu'
import { OrigineDuChoix } from '../../../domain/origine-du-choix'
import { ModifieParUtilisateur } from '../../../domain/registre/tracabilite'

const COOP = OrigineDuChoix('coop')

type ChampDeLaFiche = Exclude<ChampATrancher, 'visibilite'>

const estDeLaFiche = (champ: ChampATrancher): champ is ChampDeLaFiche =>
  champ !== 'visibilite'

export const resoudreLesDifferences = ({
  lieu,
  coop,
  ecarts,
  choix,
  par,
  maintenant,
}: {
  readonly lieu: Lieu
  readonly coop: LieuCompare
  readonly ecarts: readonly Difference[]
  readonly choix: ChoixDesDifferences
  readonly par: UtilisateurId
  readonly maintenant: Date
}): Lieu => {
  const reprisDeLaCoop = ecarts
    .map(({ champ }) => champ)
    .filter(estATrancher)
    .filter((champ) => choix[champ] === COOP)

  return {
    ...lieu,
    fiche: {
      ...lieu.fiche,
      ...Object.fromEntries(
        reprisDeLaCoop
          .filter(estDeLaFiche)
          .map((champ) => [champ, coop.fiche[champ]] as const),
      ),
    },
    visibilite: reprisDeLaCoop.includes('visibilite')
      ? coop.visibilite
      : lieu.visibilite,
    tracabilite: {
      ...lieu.tracabilite,
      derniereModification: ModifieParUtilisateur(maintenant, par),
    },
  }
}
