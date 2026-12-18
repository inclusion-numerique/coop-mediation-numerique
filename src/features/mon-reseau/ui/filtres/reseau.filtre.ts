import type { AdresseCourante } from '@/libraries/etat-d-url'
import {
  filtreDeRecherche,
  pagination,
  TAILLES_DE_PAGE_COURANTES,
} from '@/libraries/etat-d-url'
import { CodeInsee } from '@/libraries/insee'

export const filtreDesCommunesDuReseau = filtreDeRecherche({
  titre: 'Communes',
  prefixe: 'Commune : ',
  cle: 'communes',
  schema: CodeInsee.schema,
})

const LIGNES_PAR_DEFAUT = 20

export const paginationDuReseau = pagination({
  lignes: TAILLES_DE_PAGE_COURANTES.filter(
    (lignes) => lignes >= LIGNES_PAR_DEFAUT,
  ),
  parDefaut: LIGNES_PAR_DEFAUT,
})

export type ParametresDuReseau = AdresseCourante['parametres']
