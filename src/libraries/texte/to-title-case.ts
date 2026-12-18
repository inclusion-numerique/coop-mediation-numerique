const SEPARATEURS_DE_MOTS = /(\s+|['()*[\]’-])/

// List of words to keep in lowercase unless they start the string
const lowercaseWords = new Set([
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

const splitters = new Set([' ', '-', "'", '*', '’', '(', ')', '[', ']'])

type ToTitleCaseOptions = {
  noUpper?: boolean // Only lowercase relevent letter, never uppercase
}

export const toTitleCase = (
  input: string,
  options?: ToTitleCaseOptions,
): string => {
  // Split the input into words and process each one
  const words = input.split(SEPARATEURS_DE_MOTS) // Include whitespace, special characters, and brackets in the split array to preserve them

  return words
    .map((word, index) => {
      // Check if the word is one of the special lowercase words and not the first word
      if (index !== 0 && lowercaseWords.has(word.toLowerCase())) {
        return word.toLowerCase()
      }

      if (splitters.has(word)) {
        return word // return the hyphen or apostrophe without modification
      }

      // Capitalize the first character and make the rest lowercase
      return (
        (options?.noUpper ? word.charAt(0) : word.charAt(0).toUpperCase()) +
        word.slice(1).toLowerCase()
      )
    })
    .join('')
}
