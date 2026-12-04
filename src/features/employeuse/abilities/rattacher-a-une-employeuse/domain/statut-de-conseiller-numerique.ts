import type { ContratDeLaPersonne } from '../../../domain/rupture/rupture-sans-contrat'

export type StatutDeConseillerNumerique =
  | { readonly _tag: 'CompteInconnu' }
  | {
      readonly _tag: 'EnPoste'
      readonly contrats: readonly ContratDeLaPersonne[]
    }
  | { readonly _tag: 'HorsPoste' }
