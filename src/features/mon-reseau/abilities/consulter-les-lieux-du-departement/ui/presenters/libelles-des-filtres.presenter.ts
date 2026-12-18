import { pluriel } from '@/libraries/pluriel'

export const libelleDesResultats = (total: number, filtre: boolean): string => {
  if (total > 0) {
    return `${total} ${pluriel(total, 'lieu', 'lieux')}`
  }
  return filtre
    ? 'Aucun lieu ne correspond à votre recherche'
    : 'Aucun lieu référencé'
}
