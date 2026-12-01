import type {
  GarderLesTagsDeLEquipe,
  LireLeCoordinateur,
  LireLesAdhesionsDeLaPaire,
  MediateurId,
} from '../../../domain'
import type { Depart } from './depart'
import type { Partant, PrevenanceDuDepart } from './prevenance-du-depart'

export type EnregistrerLeDepart = (depart: Depart) => Promise<void>

export type LireLePartant = (
  mediateurId: MediateurId,
) => Promise<Partant | null>

export type PrevenirDuDepart = (prevenance: PrevenanceDuDepart) => Promise<void>

export type QuitterUneEquipePorts = {
  readonly lireLesAdhesionsDeLaPaire: LireLesAdhesionsDeLaPaire
  readonly enregistrerLeDepart: EnregistrerLeDepart
  readonly garderLesTagsDeLEquipe: GarderLesTagsDeLEquipe
  readonly lireLeCoordinateur: LireLeCoordinateur
  readonly lireLePartant: LireLePartant
  readonly prevenirDuDepart: PrevenirDuDepart
}
