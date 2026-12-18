import { dateAsTimeInTimeZone } from '@/libraries/date'
import { numberToString } from '@/libraries/nombre'
import type { RendezVousDeLaChronologie } from '../../../../domain'
import {
  apparenceDuStatut,
  type SeveriteDeBadge,
} from '../../../../ui/labels/libelles/statut-de-rendez-vous.labels'

export type CarteDeRendezVous = {
  readonly id: number
  readonly collectif: boolean
  readonly horaires: string
  readonly description: string
  readonly statut: {
    readonly libelle: string
    readonly severite: SeveriteDeBadge
  }
  readonly aRenseigner: boolean
  readonly lien: string
}

const placesDuCollectif = (
  places: RendezVousDeLaChronologie['places'],
): string => (places === null ? '' : `(${numberToString(places)} places)`)

const descriptionDe = ({
  motif,
  titre,
  places,
  participants,
}: RendezVousDeLaChronologie): string => {
  const collectif = motif?.collectif ?? false
  return [
    motif?.nom ?? '',
    collectif ? titre : '',
    collectif ? placesDuCollectif(places) : `avec ${participants.join(', ')}`,
  ]
    .filter(Boolean)
    .join(' ')
}

export const carteDeRendezVous = (
  rendezVous: RendezVousDeLaChronologie,
  fuseau: string,
): CarteDeRendezVous => ({
  id: rendezVous.id,
  collectif: rendezVous.motif?.collectif ?? false,
  horaires: `${dateAsTimeInTimeZone(rendezVous.debut, fuseau)} à ${dateAsTimeInTimeZone(rendezVous.fin, fuseau)}`,
  description: descriptionDe(rendezVous),
  statut: apparenceDuStatut(rendezVous.statut),
  aRenseigner: rendezVous.statut === 'Passe' || rendezVous.statut === 'Honore',
  lien: rendezVous.lienAgent,
})
