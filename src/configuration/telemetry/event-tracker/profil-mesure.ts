export type ProfilMesure = 'mediateur' | 'coordinateur' | 'conseiller-numerique'

const DIMENSION_DU_PROFIL = 1

export const profilMesure = ({
  coordinateur,
  mediateur,
  isConseillerNumerique,
}: {
  readonly coordinateur: object | null
  readonly mediateur: object | null
  readonly isConseillerNumerique: boolean
}): ProfilMesure | null => {
  if (coordinateur !== null) {
    return 'coordinateur'
  }
  if (mediateur === null) {
    return null
  }
  return isConseillerNumerique ? 'conseiller-numerique' : 'mediateur'
}

export const commandeDuProfil = (
  profil: ProfilMesure,
): readonly [string, number, ProfilMesure] => [
  'setCustomDimension',
  DIMENSION_DU_PROFIL,
  profil,
]
