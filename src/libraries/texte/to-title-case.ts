const SEPARATEURS_DE_MOTS = /([\s'()*[\]’-])/

const MOTS_DE_LIAISON = new Set([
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

type ToTitleCaseOptions = {
  noUpper?: boolean
}

export const toTitleCase = (
  input: string,
  options?: ToTitleCaseOptions,
): string =>
  input
    .split(SEPARATEURS_DE_MOTS)
    .map((word, index) => {
      if (index !== 0 && MOTS_DE_LIAISON.has(word.toLowerCase())) {
        return word.toLowerCase()
      }
      return (
        (options?.noUpper ? word.charAt(0) : word.charAt(0).toUpperCase()) +
        word.slice(1).toLowerCase()
      )
    })
    .join('')
