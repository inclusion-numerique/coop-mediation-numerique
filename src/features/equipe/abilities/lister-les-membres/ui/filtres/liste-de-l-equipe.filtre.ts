import type { Paginated } from '@arckit/resultset'
import {
  criteresDeLEquipe,
  triDeLEquipe,
} from '@/features/equipe/ui/filtres/equipe.filtre'
import {
  type AdresseCourante,
  composerLEtat,
  pagination,
  TAILLES_DE_PAGE_COURANTES,
} from '@/libraries/etat-d-url'

export type ParametresDeLaListe = AdresseCourante['parametres']

export const paginationDeLEquipe = pagination({
  lignes: TAILLES_DE_PAGE_COURANTES,
  parDefaut: 50,
})

const listeDeLEquipe = composerLEtat(triDeLEquipe, paginationDeLEquipe)

export const requeteDeLaListe = (parametres: ParametresDeLaListe) => ({
  criteres: criteresDeLEquipe(parametres),
  ...listeDeLEquipe.charger(parametres).pagination,
})

export const liensDeLaListe = (
  adresse: AdresseCourante,
  resultat: Paginated<unknown>,
) => ({
  colonnes: listeDeLEquipe.tri.liens(
    adresse,
    listeDeLEquipe.charger(adresse.parametres),
  ),
  pages: listeDeLEquipe.pagination.liens(adresse, resultat),
})

export type LiensDeLaListe = ReturnType<typeof liensDeLaListe>
