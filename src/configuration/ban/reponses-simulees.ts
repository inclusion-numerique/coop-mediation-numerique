import type { Feature } from '@/libraries/ban'

export const RUE_DE_VIARMES: Feature = {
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

export const AVENUE_DE_SEGUR: Feature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [2.308628, 48.850699] },
  properties: {
    label: '20 Avenue de Ségur 75007 Paris',
    score: 0.9716281818181818,
    housenumber: '20',
    id: '75107_8909_00020',
    banId: 'c575af14-f697-464c-b70b-914cedb239a4',
    name: '20 Avenue de Ségur',
    postcode: '75007',
    citycode: '75107',
    x: 649266.35,
    y: 6861406.23,
    city: 'Paris',
    context: '75, Paris, Île-de-France',
    type: 'housenumber',
    importance: 0.68791,
    street: 'Avenue de Ségur',
  },
}
