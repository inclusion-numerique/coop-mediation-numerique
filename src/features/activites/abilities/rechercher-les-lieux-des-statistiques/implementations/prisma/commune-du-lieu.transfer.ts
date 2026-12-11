import { Commune } from '../../../../domain'
import type { LieuDesStatistiques } from '../../domain'

type LigneDeCommune = {
  readonly code_insee: string
  readonly nom: string | null
  readonly code_postal: string | null
}

export const communesDesLieux = (
  lignes: readonly LigneDeCommune[],
): readonly LieuDesStatistiques[] =>
  lignes.flatMap(({ code_insee, nom, code_postal }) =>
    nom === null || code_postal === null
      ? []
      : [
          {
            genre: 'Commune',
            commune: Commune({
              nom,
              codePostal: code_postal,
              codeInsee: code_insee,
            }),
          },
        ],
  )
