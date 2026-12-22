'use client'

import {
  type inferParserType,
  type ParserMap,
  parseAsString,
  useQueryStates,
} from 'nuqs'
import { mesurer } from '@/libraries/nextjs/mesure'
import { CLES_REMISES_A_ZERO } from '../definition'
import { filtresAppliques } from '../definition/filtres-appliques'

const REMISES_A_ZERO = Object.fromEntries(
  CLES_REMISES_A_ZERO.map((cle) => [cle, parseAsString]),
)

const SANS_PAGE = Object.fromEntries(
  CLES_REMISES_A_ZERO.map((cle) => [cle, null]),
)

const mesurerLeFiltre = (nom: string): void =>
  mesurer({ categorie: 'Filters', action: 'applied', nom })

const valeurParDefaut = (parseur: ParserMap[string]): unknown =>
  'defaultValue' in parseur ? parseur.defaultValue : null

export const useFiltre = <P extends ParserMap>(parametres: P) => {
  const [lues, ecrire] = useQueryStates(
    { ...parametres, ...REMISES_A_ZERO },
    { shallow: false, scroll: false },
  )

  const completes = Object.fromEntries(
    Object.entries(parametres).map(([cle, parseur]) => [
      cle,
      cle in lues ? lues[cle] : valeurParDefaut(parseur),
    ]),
  )

  return [
    completes as inferParserType<P>,
    (valeurs: Partial<inferParserType<P>>) => {
      filtresAppliques(valeurs).forEach(mesurerLeFiltre)
      return ecrire({ ...valeurs, ...SANS_PAGE } as Parameters<
        typeof ecrire
      >[0])
    },
  ] as const
}
