import type { Paginated } from '@arckit/resultset'
import type { BeneficiaireListItem } from '@/features/beneficiaire/abilities/lister-beneficiaires/domain/liste-des-beneficiaires'
import { pluriel } from '@/libraries/pluriel'
import {
  type BeneficiaireRow,
  toBeneficiaireRow,
} from './ligne-du-beneficiaire.presenter'

type BeneficiairesPaginationView = {
  readonly currentPage: number
  readonly pageSize: number
  readonly totalItems: number
  readonly totalPages: number
  readonly hasMultiplePages: boolean
}

export type VueDeMesBeneficiaires =
  | { readonly tag: 'empty' }
  | { readonly tag: 'noResults'; readonly recherche: string }
  | {
      readonly tag: 'results'
      readonly rows: readonly BeneficiaireRow[]
      readonly pagination: BeneficiairesPaginationView
    }

export const resumeDeLaListe = (view: VueDeMesBeneficiaires): string =>
  view.tag === 'results'
    ? `${view.pagination.totalItems} ${pluriel(view.pagination.totalItems, 'bénéficiaire', 'bénéficiaires')} dans la liste`
    : 'Aucun bénéficiaire ne correspond à votre recherche'

export const presentMesBeneficiaires = (
  result: Paginated<BeneficiaireListItem>,
  recherche?: string,
): VueDeMesBeneficiaires => {
  if (result.totalItems === 0) {
    return recherche ? { tag: 'noResults', recherche } : { tag: 'empty' }
  }

  const totalPages = Math.max(1, Math.ceil(result.totalItems / result.pageSize))

  return {
    tag: 'results',
    rows: result.items.map(toBeneficiaireRow),
    pagination: {
      currentPage: result.currentPage,
      pageSize: result.pageSize,
      totalItems: result.totalItems,
      totalPages,
      hasMultiplePages: totalPages > 1,
    },
  }
}
