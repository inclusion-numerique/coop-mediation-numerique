import { Sort } from '@arckit/resultset'
import {
  composerLEtat,
  pagination,
  TAILLES_DE_PAGE_D_ADMINISTRATION,
  triParmi,
} from '@/libraries/etat-d-url'
import type { ColonneTriable } from '../../domain'

const colonnesTriables: readonly ColonneTriable[] = [
  'creation',
  'derniereConnexion',
  'derniereVisite',
  'nom',
  'courriel',
  'accompagnements',
  'lieuxActivite',
  'beneficiaires',
]

export const paginationDesUtilisateurs = pagination({
  lignes: TAILLES_DE_PAGE_D_ADMINISTRATION,
  parDefaut: 100,
})

export const listeDesUtilisateurs = composerLEtat(
  triParmi({
    colonnes: colonnesTriables,
    parDefaut: Sort('creation', 'desc'),
  }),
  paginationDesUtilisateurs,
)

export const CHEMIN_DES_UTILISATEURS = '/administration/utilisateurs'
