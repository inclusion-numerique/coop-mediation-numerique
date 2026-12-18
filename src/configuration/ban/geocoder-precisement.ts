import { environnementServeur } from '@/configuration/environnement/serveur'
import { instrument } from '@/configuration/telemetry/serveur'
import { geocoderPrecisement as geocoderSurLApi } from '@/libraries/ban'
import { geocoderPrecisementSimule } from './geocoder-precisement.simule'

const operation = {
  name: 'http.ban.search',
  service: 'base-adresse-nationale',
}

export const geocoderPrecisement = (
  adresse: Parameters<typeof geocoderSurLApi>[0],
) =>
  environnementServeur().IS_E2E
    ? geocoderPrecisementSimule(adresse)
    : instrument(operation, () => geocoderSurLApi(adresse))
