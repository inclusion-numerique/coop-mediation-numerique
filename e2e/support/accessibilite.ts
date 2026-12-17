import type axe from 'axe-core'

type PageAvecAxe = Cypress.AUTWindow & { axe: typeof axe }

const LARGEUR_REDUITE = 320
const REGLES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

const decrire = (element: Element) =>
  element.outerHTML.replaceAll(/\s+/g, ' ').slice(0, 160)

const estVisible = (element: Element) =>
  element.checkVisibility({ visibilityProperty: true }) &&
  element.closest('dialog:not([open])') === null

const visibles = (document: Document, selecteur: string) =>
  [...document.querySelectorAll(selecteur)].filter(estVisible)

const titrePrincipalUnique = (document: Document): readonly string[] => {
  const nombre = visibles(document, 'h1').length
  return nombre === 1 ? [] : [`${nombre} titres de niveau 1`]
}

const sautsDeTitre = (document: Document): readonly string[] =>
  visibles(document, 'h1, h2, h3, h4, h5, h6')
    .map((titre) => ({ niveau: Number(titre.tagName.at(1)), titre }))
    .filter(
      ({ niveau }, rang, titres) =>
        niveau > (titres[rang - 1]?.niveau ?? niveau) + 1,
    )
    .map(({ titre }) => `saut de niveau avant ${decrire(titre)}`)

const navigationsSansNom = (document: Document): readonly string[] =>
  [...document.querySelectorAll('nav')]
    .filter((nav) => !nav.matches('[aria-label], [aria-labelledby]'))
    .map((nav) => `navigation sans nom : ${decrire(nav)}`)

const debordement = (document: Document): readonly string[] => {
  const largeur = document.documentElement.scrollWidth
  return largeur <= LARGEUR_REDUITE + 1
    ? []
    : [`déborde à ${LARGEUR_REDUITE} px (${largeur} px)`]
}

const violations = async (page: PageAvecAxe): Promise<readonly string[]> => {
  const { violations } = await page.axe.run(page.document, {
    runOnly: REGLES,
  })
  return violations.flatMap(({ id, nodes }) =>
    nodes.map(({ html }) => `${id} : ${html}`),
  )
}

const pageAvecAxe = () =>
  cy
    .readFile('node_modules/axe-core/axe.min.js', { log: false })
    .then((source: string) =>
      cy.window().then((page) => {
        page.eval(source)
        return page as PageAvecAxe
      }),
    )

export const defautsDAccessibilite = () =>
  pageAvecAxe().then(async (page) => [
    ...titrePrincipalUnique(page.document),
    ...sautsDeTitre(page.document),
    ...navigationsSansNom(page.document),
    ...(await violations(page)),
  ])

export const defautsSurPetitEcran = () => cy.document().then(debordement)
