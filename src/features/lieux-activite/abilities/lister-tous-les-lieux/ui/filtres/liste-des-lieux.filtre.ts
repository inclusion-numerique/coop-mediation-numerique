import { Sort } from '@arckit/resultset'
import {
  type AdresseCourante,
  composerLEtat,
  pagination,
  rechercheLibre,
  TAILLES_DE_PAGE_D_ADMINISTRATION,
  triParmi,
} from '@/libraries/etat-d-url'
import type {
  ColonneTriable,
  CriteresDeLaListe,
} from '../../domain/criteres-de-la-liste'
import type { PageDeLieux } from '../../domain/ligne-de-la-liste'

const COLONNES_TRIABLES = [
  'nom',
  'creation',
  'modification',
  'mediateursEnActivite',
] as const satisfies readonly ColonneTriable[]

const CHEMIN_DES_LIEUX = '/administration/lieux-activite'

export const paginationDesLieux = pagination({
  lignes: TAILLES_DE_PAGE_D_ADMINISTRATION,
  parDefaut: 100,
})

const listeDesLieux = composerLEtat(
  rechercheLibre,
  triParmi({ colonnes: COLONNES_TRIABLES, parDefaut: Sort('nom', 'asc') }),
  paginationDesLieux,
)

export const criteresDeLaListe = (
  parametres: AdresseCourante['parametres'],
): CriteresDeLaListe => {
  const { recherche, tri, pagination: lue } = listeDesLieux.charger(parametres)
  return { recherche, tri, ...lue }
}

export const liensDeLaListe = (
  parametres: AdresseCourante['parametres'],
  resultat: PageDeLieux,
) => {
  const adresse = { chemin: CHEMIN_DES_LIEUX, parametres }
  return {
    colonnes: listeDesLieux.tri.liens(
      adresse,
      listeDesLieux.charger(parametres),
    ),
    pages: listeDesLieux.pagination.liens(adresse, resultat),
  }
}

export type LiensDeLaListe = ReturnType<typeof liensDeLaListe>
