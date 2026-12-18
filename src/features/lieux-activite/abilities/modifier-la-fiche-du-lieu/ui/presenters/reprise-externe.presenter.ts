import { libelleDeLaSource } from '@/features/lieux-activite/domain/cartographie-nationale/sources'
import { type ChampCompare, differences } from '../../../../domain/differences'
import type { FicheDuLieu } from '../../domain/index'
import { affichee, type ValeurAffichee } from './valeur-affichee.presenter'

export type DifferenceAffichee = {
  readonly champ: ChampCompare
  readonly libelle: string
  readonly aTrancher: boolean
  readonly coop: ValeurAffichee
  readonly registre: ValeurAffichee
}

export type RepriseExterne = {
  readonly source: string
  readonly le: Date
  readonly votreDerniereModificationLe: Date
  readonly differences: readonly DifferenceAffichee[]
}

export const repriseExterne = ({
  lieu,
  coop,
  derniereModificationCoop,
}: FicheDuLieu): RepriseExterne | null => {
  const { derniereModification } = lieu.tracabilite

  if (derniereModification._tag !== 'ParSource') {
    return null
  }

  return {
    source: libelleDeLaSource(derniereModification.source),
    le: derniereModification.date,
    votreDerniereModificationLe: derniereModificationCoop,
    differences: differences(coop, lieu).map(
      ({ champ, libelle, aTrancher, coop: saisie, registre }) => ({
        champ,
        libelle,
        aTrancher,
        coop: affichee(champ, saisie),
        registre: affichee(champ, registre),
      }),
    ),
  }
}
