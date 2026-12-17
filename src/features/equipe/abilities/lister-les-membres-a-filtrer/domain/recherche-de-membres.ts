import { contientSansAccent } from '@/libraries/texte'
import type { MembreAFiltrer, MembresAFiltrer } from './membre-a-filtrer'

const MEMBRES_TROUVES = 10

export const membresRecherches = (
  membres: readonly MembreAFiltrer[],
  recherche: string,
): MembresAFiltrer => {
  const trouves = membres.filter(
    ({ nom, email }) =>
      contientSansAccent(nom, recherche) ||
      contientSansAccent(email, recherche),
  )
  return {
    membres: trouves.slice(0, MEMBRES_TROUVES),
    total: trouves.length,
  }
}
