import {
  DEUXIEME_RELANCE_EN_JOURS,
  type PalierDeRelance,
  PREMIERE_RELANCE_EN_JOURS,
} from '@/features/utilisateurs/domain'

export type BienDemarrer = {
  readonly _tag: 'BienDemarrer'
  readonly palier: PalierDeRelance
}

export type RelanceDuCompte = {
  readonly _tag: 'RelanceDuCompte'
  readonly palier: PalierDeRelance
  readonly moisDepuisLInscription: 1 | 2
}

export type RelanceDuNouvelInscrit = BienDemarrer | RelanceDuCompte

export const relanceDuNouvelInscrit = (
  palier: PalierDeRelance,
): RelanceDuNouvelInscrit => {
  if (palier === PREMIERE_RELANCE_EN_JOURS) {
    return { _tag: 'BienDemarrer', palier }
  }
  return {
    _tag: 'RelanceDuCompte',
    palier,
    moisDepuisLInscription: palier === DEUXIEME_RELANCE_EN_JOURS ? 1 : 2,
  }
}
