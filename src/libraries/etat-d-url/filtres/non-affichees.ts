import type { SelectOption } from '@/libraries/ui'

export type OptionsTrouvees =
  | readonly SelectOption[]
  | { readonly options: readonly SelectOption[]; readonly total: number }

const cleDe = ({ value }: SelectOption): string => value

export const optionsDe = (
  trouvees: OptionsTrouvees,
): readonly SelectOption[] =>
  'options' in trouvees ? trouvees.options : trouvees

export const trouveesNonAffichees = (trouvees: OptionsTrouvees): number =>
  'options' in trouvees ? trouvees.total - trouvees.options.length : 0

export const suggestionsNonAffichees = ({
  total,
  suggestions,
  choisies,
}: {
  total: number
  suggestions: readonly SelectOption[]
  choisies: readonly SelectOption[]
}): number =>
  Math.max(0, total - new Set([...suggestions, ...choisies].map(cleDe)).size)
