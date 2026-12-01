import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { MediateurId } from '@/features/beneficiaire/domain/mediateur-id'
import { RdvUserId } from '@/features/beneficiaire/domain/rdv-user-id'
import type { GroupeDeDoublons } from '../../domain/doublons'

export type LigneDeDoublon = {
  readonly mediateur_id: string
  readonly rdv_user_id: number
  readonly id: string
  readonly accompagnements_count: number
  readonly creation: Date
}

const cleDuGroupe = (ligne: LigneDeDoublon): string =>
  `${ligne.mediateur_id}:${ligne.rdv_user_id}`

export const groupesDeDoublons = (
  lignes: readonly LigneDeDoublon[],
): readonly GroupeDeDoublons[] => [
  ...lignes
    .reduce((groupes, ligne) => {
      const cle = cleDuGroupe(ligne)
      const fiche = {
        id: BeneficiaireId(ligne.id),
        accompagnements: ligne.accompagnements_count,
        creation: ligne.creation,
      }
      const groupe = groupes.get(cle)

      return groupes.set(cle, {
        mediateurId: MediateurId(ligne.mediateur_id),
        rdvUserId: RdvUserId(ligne.rdv_user_id),
        fiches: groupe === undefined ? [fiche] : [...groupe.fiches, fiche],
      })
    }, new Map<string, GroupeDeDoublons>())
    .values(),
]
