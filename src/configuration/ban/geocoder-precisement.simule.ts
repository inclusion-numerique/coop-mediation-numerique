import {
  banFeatureToAdresseBanData,
  type Feature,
  type geocoderPrecisement,
} from '@/libraries/ban'
import { AVENUE_DE_SEGUR, RUE_DE_VIARMES } from './reponses-simulees'

type AdresseAGeocoder = Parameters<typeof geocoderPrecisement>[0]

type AdresseGeocodee = Awaited<ReturnType<typeof geocoderPrecisement>>

const REPONSES: ReadonlyMap<string, Feature> = new Map([
  ['1 rue du vide 75101', RUE_DE_VIARMES],
  ['20 Avenue de Ségur 75107', AVENUE_DE_SEGUR],
])

export const geocoderPrecisementSimule = ({
  adresse,
  codeInsee,
}: AdresseAGeocoder): Promise<AdresseGeocodee> => {
  const reponse = REPONSES.get(`${adresse} ${codeInsee}`)
  return Promise.resolve(
    reponse === undefined ? null : banFeatureToAdresseBanData(reponse),
  )
}
