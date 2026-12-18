import { dureeAsString } from '@/libraries/date'

export const dureeAccompagnementPersonnaliseeValue = 'personnaliser' as const

const libelleDeLaDuree = (minutes: string): string =>
  dureeAsString(Number(minutes))

export const dureeAccompagnementParDefautLabels = {
  '15': libelleDeLaDuree('15'),
  '30': libelleDeLaDuree('30'),
  '45': libelleDeLaDuree('45'),
  '60': libelleDeLaDuree('60'),
  '90': libelleDeLaDuree('90'),
  '120': libelleDeLaDuree('120'),
  [dureeAccompagnementPersonnaliseeValue]: 'Personnaliser',
} as const

export const tranchesDeDureeDesStatistiques = [
  {
    key: '30',
    min: 0,
    max: 30,
    label: 'Moins de 30 min',
  },
  {
    key: '60',
    min: 30,
    max: 60,
    label: '30min à 1 h',
  },
  {
    key: '120',
    min: 60,
    max: 120,
    label: '1 h à 2 h',
  },
  {
    key: 'more',
    min: 120,
    max: null,
    label: '2 h et plus',
  },
]

export type DefaultDureeAccompagnementParDefaut =
  keyof typeof dureeAccompagnementParDefautLabels

export const dureeAcompagnementParDefautDefaultValues = [
  '15',
  '30',
  '45',
  '60',
  '90',
  '120',
  dureeAccompagnementPersonnaliseeValue,
] as const satisfies readonly DefaultDureeAccompagnementParDefaut[]
