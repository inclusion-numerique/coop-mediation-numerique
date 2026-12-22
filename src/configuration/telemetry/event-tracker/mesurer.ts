import { matomoBrowserEventTracker } from '@arckit/telemetry/event-tracker'
import { adresseMesuree } from './adresse-mesuree'
import { evenementMesure, type MesureRecue } from './evenement-mesure'

const suiviDesEvenements = matomoBrowserEventTracker()

export const mesurer = (mesure: MesureRecue): void => {
  const evenement = evenementMesure(mesure)
  if (evenement === null) {
    return
  }
  window._paq?.push(['setCustomUrl', adresseMesuree(window.location.href)])
  suiviDesEvenements.track(evenement)
}
