import type {
  PortsDuRetraitDuContact,
  UtilisateurId,
} from '@/features/utilisateurs/domain'
import type { CompteAFusionner } from './compte-a-fusionner'
import type { FusionAutorisee } from './fusion-autorisee'

type LireLesComptesAFusionner = (ids: {
  readonly sourceId: UtilisateurId
  readonly cibleId: UtilisateurId
}) => Promise<{
  readonly source: CompteAFusionner | null
  readonly cible: CompteAFusionner | null
}>

type Fusionner = (fusion: FusionAutorisee) => Promise<void>

export type FusionnerDesComptesPorts = PortsDuRetraitDuContact & {
  readonly lireLesComptesAFusionner: LireLesComptesAFusionner
  readonly fusionner: Fusionner
}
