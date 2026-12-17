const PORTEURS_DE_SENS = [
  'p, li, dt, dd, h1, h2, h3, h4, h5, h6',
  'td, th, caption, label, legend, figcaption, blockquote, pre, address',
  'a, button, summary, option, textarea, output, [contenteditable="true"]',
  '[role="heading"], [role="tab"], [role="option"], [role="status"], [role="alert"]',
].join(', ')

const HORS_LECTURE = 'svg, script, style, noscript, [aria-hidden="true"]'

const estLu = (element: Element) => element.closest(HORS_LECTURE) === null

const decrire = (element: Element) =>
  element.outerHTML.replaceAll(/\s+/g, ' ').slice(0, 160)

const estAffiche = (element: Element) =>
  element.checkVisibility({ visibilityProperty: true })

const texteDirect = ({ childNodes }: Element) =>
  [...childNodes]
    .filter(({ nodeType }) => nodeType === Node.TEXT_NODE)
    .map(({ textContent }) => textContent ?? '')
    .join('')

const contientUnMot = (texte: string) => /[\p{L}\p{N}]{2}/u.test(texte)

export const textesSansBalise = (racine: Element): readonly string[] =>
  [...racine.querySelectorAll('*')]
    .filter((element) => contientUnMot(texteDirect(element)))
    .filter((element) => element.closest(PORTEURS_DE_SENS) === null)
    .filter(estLu)
    .filter(estAffiche)
    .map((element) => `texte sans paragraphe ni liste : ${decrire(element)}`)

const estNomme = (element: Element) =>
  element.matches('[aria-label], [aria-labelledby]') ||
  element.querySelector('caption') !== null

const tableauxSansNom = (racine: Element) =>
  [...racine.querySelectorAll('table')]
    .filter((tableau) => estLu(tableau) && !estNomme(tableau))
    .map((tableau) => `tableau sans nom : ${decrire(tableau)}`)

const enTetesSansPortee = (racine: Element) =>
  [...racine.querySelectorAll('th:not([scope])')]
    .filter(estLu)
    .map((enTete) => `en-tête de tableau sans scope : ${decrire(enTete)}`)

export const defautsDesTableaux = (racine: Element): readonly string[] => [
  ...tableauxSansNom(racine),
  ...enTetesSansPortee(racine),
]
