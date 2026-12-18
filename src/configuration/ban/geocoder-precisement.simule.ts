import {
  banFeatureToAdresseBanData,
  type Feature,
  type geocoderPrecisement,
} from '@/libraries/ban'

type AdresseAGeocoder = Parameters<typeof geocoderPrecisement>[0]

type AdresseGeocodee = Awaited<ReturnType<typeof geocoderPrecisement>>

const RUE_DE_VIARMES: Feature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [2.342357, 48.862434] },
  properties: {
    label: '1 Rue de Viarmes 75001 Paris',
    score: 0.6574133333333332,
    housenumber: '1',
    id: '75101_9733_00001',
    name: '1 Rue de Viarmes',
    postcode: '75001',
    citycode: '75101',
    x: 651752.23,
    y: 6862689.92,
    city: 'Paris',
    context: '75, Paris, Île-de-France',
    type: 'housenumber',
    importance: 0.56488,
    street: 'Rue de Viarmes',
  },
}

const REPONSES: ReadonlyMap<string, Feature> = new Map([
  ['1 rue du vide 75101', RUE_DE_VIARMES],
])

export const geocoderPrecisementSimule = async ({
  adresse,
  codeInsee,
}: AdresseAGeocoder): Promise<AdresseGeocodee> => {
  const reponse = REPONSES.get(`${adresse} ${codeInsee}`)
  return reponse === undefined ? null : banFeatureToAdresseBanData(reponse)
}
