import type { Rubrique } from '@/features/navigation/domain'

export const RUBRIQUES_DU_PLAN: Readonly<Record<Rubrique, string>> = {
  Coop: 'Mon espace',
  Administration: 'Administration',
  PagesPubliques: 'Pages publiques',
}
