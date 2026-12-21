import { environnementServeur } from '@/configuration/environnement/serveur'
import { instrument } from '@/configuration/telemetry/serveur'
import { searchAdresse } from '@/libraries/ban'
import { geocoderSimule } from './geocoder.simule'

const operation = {
  name: 'http.ban.search',
  service: 'base-adresse-nationale',
}

export const geocoder = (requete: string) =>
  environnementServeur().IS_E2E
    ? geocoderSimule(requete)
    : instrument(operation, () => searchAdresse(requete))
