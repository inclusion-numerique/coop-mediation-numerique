import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'

export const ProfilDuMediateur = defineModel(
  z
    .enum([
      'ConseillerNumerique',
      'Mediateur',
      'CoordinateurConseillerNumerique',
      'CoordinateurHorsDispositif',
    ])
    .brand(
      // Stryker disable next-line StringLiteral: la marque n’existe que pour le typage
      'ProfilDuMediateur',
    ),
)

export type ProfilDuMediateur = Model.TypeOf<typeof ProfilDuMediateur>

const profilDuCoordinateur = (estConseillerNumerique: boolean) =>
  estConseillerNumerique
    ? 'CoordinateurConseillerNumerique'
    : 'CoordinateurHorsDispositif'

const profilDeMediation = (estConseillerNumerique: boolean) =>
  estConseillerNumerique ? 'ConseillerNumerique' : 'Mediateur'

export const profilDuMediateur = ({
  estCoordinateur,
  estConseillerNumerique,
}: {
  readonly estCoordinateur: boolean
  readonly estConseillerNumerique: boolean
}): ProfilDuMediateur =>
  ProfilDuMediateur(
    (estCoordinateur ? profilDuCoordinateur : profilDeMediation)(
      estConseillerNumerique,
    ),
  )
