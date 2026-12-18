const MOTS_EN_MINUSCULE = new Set([
  'des',
  'de',
  'la',
  'le',
  'du',
  'l',
  'd',
  'les',
  'et',
  'sur',
  'bis',
  'ter',
  'quater',
])

const SEPARATEURS = /(\s|['()*[\]’-])/

type ToTitleCaseOptions = {
  noUpper?: boolean
}

const initiale = (mot: string, options?: ToTitleCaseOptions): string =>
  options?.noUpper ? mot.charAt(0) : mot.charAt(0).toUpperCase()

const enTitre =
  (options?: ToTitleCaseOptions) =>
  (mot: string, index: number): string =>
    index !== 0 && MOTS_EN_MINUSCULE.has(mot.toLowerCase())
      ? mot.toLowerCase()
      : initiale(mot, options) + mot.slice(1).toLowerCase()

export const toTitleCase: {
  (input: string, options?: ToTitleCaseOptions): string
  (input: null, options?: ToTitleCaseOptions): null
  (input: undefined, options?: ToTitleCaseOptions): undefined
  (input: string | null, options?: ToTitleCaseOptions): string | null
  (input: string | undefined, options?: ToTitleCaseOptions): string | undefined
  (input: undefined | null, options?: ToTitleCaseOptions): undefined | null
} = (input, options?: ToTitleCaseOptions) =>
  input == null
    ? (input as never)
    : (input.split(SEPARATEURS).map(enTitre(options)).join('') as never)
