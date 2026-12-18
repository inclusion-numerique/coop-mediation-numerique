import type axe from 'axe-core'
import { defautsDesTableaux, textesSansBalise } from './balisage'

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

const ZONES = [
  { nom: 'en-tête', selecteur: 'header.fr-header', role: 'banner' },
  { nom: 'contenu principal', selecteur: 'main', role: 'main' },
  { nom: 'pied de page', selecteur: 'footer.fr-footer', role: 'contentinfo' },
  { nom: 'navigation', selecteur: 'nav', role: 'navigation' },
]

const zonesSansRole = (document: Document): readonly string[] =>
  ZONES.flatMap(({ nom, selecteur, role }) =>
    [...document.querySelectorAll(selecteur)]
      .filter((zone) => zone.getAttribute('role') !== role)
      .map((zone) => `${nom} sans role="${role}" : ${decrire(zone)}`),
  )

const contenuPrincipalUnique = (document: Document): readonly string[] => {
  const nombre = document.querySelectorAll('main').length
  return nombre === 1 ? [] : [`${nombre} zones de contenu principal`]
}

const evitementManquant = (document: Document): readonly string[] =>
  document.querySelector('header.fr-header') !== null &&
  document.querySelector('.fr-skiplinks a') === null
    ? ['aucun lien d’évitement']
    : []

const TEXTE_ESPACE =
  '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }'

const espacerLeTexte = (document: Document) => {
  const style = document.createElement('style')
  style.textContent = TEXTE_ESPACE
  document.head.append(style)
}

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
    ...zonesSansRole(page.document),
    ...contenuPrincipalUnique(page.document),
    ...evitementManquant(page.document),
    ...defautsDesTableaux(page.document.body),
    ...textesSansBalise(page.document.body),
    ...(await violations(page)),
  ])

export const defautsSurPetitEcran = () =>
  cy.document().then((document) => {
    const texteNormal = debordement(document)
    if (texteNormal.length > 0) {
      return texteNormal
    }
    espacerLeTexte(document)
    return debordement(document)
  })
