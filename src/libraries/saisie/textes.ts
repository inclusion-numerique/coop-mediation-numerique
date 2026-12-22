import { z } from 'zod'

const TEXTE_COURT_MAX_LENGTH = 500

export const RECHERCHE_MAX_LENGTH = 100

export const RECHERCHE_MIN_LENGTH = 3

export const TexteCourt = z
  .string()
  .max(
    TEXTE_COURT_MAX_LENGTH,
    `Ce texte ne doit pas dépasser ${TEXTE_COURT_MAX_LENGTH} caractères`,
  )

export const TexteDeRecherche = z.string().max(RECHERCHE_MAX_LENGTH)
