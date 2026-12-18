import { pluriel } from '@/libraries/pluriel'

export const statutDesOptions = ({
  ouverte,
  nombre,
  messageSiVide,
  precision,
}: {
  ouverte: boolean
  nombre: number
  messageSiVide: boolean
  precision?: string | undefined
}): string => {
  if (!ouverte || (nombre === 0 && messageSiVide)) {
    return ''
  }
  if (nombre === 0) {
    return 'Aucun résultat'
  }
  const resultats = `${nombre} ${pluriel(nombre, 'résultat', 'résultats')}`
  return precision === undefined ? resultats : `${resultats}, ${precision}`
}
