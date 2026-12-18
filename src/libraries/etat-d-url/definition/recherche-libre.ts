import { Search } from '@arckit/resultset'
import { parseAsString } from 'nuqs/server'
import { RECHERCHE_MAX_LENGTH } from '@/libraries/saisie'
import type { PieceLue } from './piece'

const parametres = { recherche: parseAsString.withDefault('') }

export type RechercheLibre = PieceLue<
  typeof parametres,
  { readonly recherche: Search }
> & { readonly _tag: 'Recherche' }

export const rechercheLibre: RechercheLibre = {
  _tag: 'Recherche',
  parametres,
  lire: ({ recherche }) => ({
    recherche: Search(recherche.trim().slice(0, RECHERCHE_MAX_LENGTH)),
  }),
  ecrire: ({ recherche }) => (recherche === undefined ? {} : { recherche }),
}
