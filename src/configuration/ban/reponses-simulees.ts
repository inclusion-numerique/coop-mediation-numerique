import type { Feature } from '@/libraries/ban'

export const RUE_DE_VIARMES: Feature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [2.342_357, 48.862_434] },
  properties: {
    label: '1 Rue de Viarmes 75001 Paris',
    score: 0.657_413_333_333_333_2,
    housenumber: '1',
    id: '75101_9733_00001',
    name: '1 Rue de Viarmes',
    postcode: '75001',
    citycode: '75101',
    x: 651_752.23,
    y: 6_862_689.92,
    city: 'Paris',
    context: '75, Paris, Île-de-France',
    type: 'housenumber',
    importance: 0.564_88,
    street: 'Rue de Viarmes',
  },
}

export const AVENUE_DE_SEGUR: Feature = {
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [2.308_628, 48.850_699] },
  properties: {
    label: '20 Avenue de Ségur 75007 Paris',
    score: 0.971_628_181_818_181_8,
    housenumber: '20',
    id: '75107_8909_00020',
    banId: 'c575af14-f697-464c-b70b-914cedb239a4',
    name: '20 Avenue de Ségur',
    postcode: '75007',
    citycode: '75107',
    x: 649_266.35,
    y: 6_861_406.23,
    city: 'Paris',
    context: '75, Paris, Île-de-France',
    type: 'housenumber',
    importance: 0.687_91,
    street: 'Avenue de Ségur',
  },
}
