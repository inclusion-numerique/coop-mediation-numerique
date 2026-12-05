import type { Siret } from '@/libraries/insee'

export type SourceDuRattachement =
  | { readonly _tag: 'Siret'; readonly siret: Siret }
  | { readonly _tag: 'ProConnect'; readonly siret: Siret | null }
