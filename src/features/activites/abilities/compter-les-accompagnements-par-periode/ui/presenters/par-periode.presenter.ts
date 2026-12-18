import type { LabelAndCount } from '@/libraries/proportions'
import type { AccompagnementsParPeriode } from '../../domain'

const libelleDuJour = (jour: string): string => {
  const [, mois, jourDuMois] = jour.split('-')
  return `${jourDuMois}/${mois}`
}

const libelleDuMois = (mois: string): string => {
  const [annee = '', numero] = mois.split('-')
  return `${numero}/${annee.slice(2)}`
}

export const parPeriodePresentes = ({
  parJour,
  parMois,
}: AccompagnementsParPeriode): {
  accompagnementsParJour: LabelAndCount[]
  accompagnementsParMois: LabelAndCount[]
} => ({
  accompagnementsParJour: parJour.map(({ jour, nombre }) => ({
    label: libelleDuJour(jour),
    count: nombre,
  })),
  accompagnementsParMois: parMois.map(({ mois, nombre }) => ({
    label: libelleDuMois(mois),
    count: nombre,
  })),
})
