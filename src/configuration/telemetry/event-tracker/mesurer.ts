import { matomoBrowserEventTracker } from '@arckit/telemetry/event-tracker'
import { evenementMesure, type MesureRecue } from './evenement-mesure'

const suiviDesEvenements = matomoBrowserEventTracker()

export const mesurer = (mesure: MesureRecue): void => {
  const evenement = evenementMesure(mesure)
  if (evenement !== null) suiviDesEvenements.track(evenement)
}
