import type { AdhesionArchivee, UtilisateurId } from '../../../domain'
import type { PrevenanceDuDepart } from './prevenance-du-depart'

export type Depart = {
  readonly adhesion: AdhesionArchivee
  readonly auteurId: UtilisateurId
}

export type DepartEnregistre = Depart & {
  readonly prevenance: PrevenanceDuDepart | null
}
