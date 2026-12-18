import { Sort } from '@arckit/resultset'
import {
  composerLEtat,
  pagination,
  rechercheLibre,
  TAILLES_DE_PAGE_D_ADMINISTRATION,
  triParmi,
} from '@/libraries/etat-d-url'
import type { ColonneDesEmployeuses } from '../../domain/employeuse-listee'

const triDesEmployeuses = triParmi({
  colonnes: [
    'nom',
    'emplois',
    'creation',
    'modification',
  ] satisfies readonly ColonneDesEmployeuses[],
  parDefaut: Sort('nom', 'asc'),
})

export const paginationDesEmployeuses = pagination({
  lignes: TAILLES_DE_PAGE_D_ADMINISTRATION,
  parDefaut: 100,
})

export const listeDesEmployeuses = composerLEtat(
  rechercheLibre,
  triDesEmployeuses,
  paginationDesEmployeuses,
)
