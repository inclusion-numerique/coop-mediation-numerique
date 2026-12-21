import type { Result } from 'axe-core'
import { defautsDesTableaux, textesSansBalise } from './balisage'

const GRAND_ECRAN = { largeur: 1280, hauteur: 800 }
const PETIT_ECRAN = { largeur: 320, hauteur: 800 }
const REGLES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']
const AXE = 'node_modules/axe-core/axe.min.js'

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
    .filter(
      (nav) =>
        !nav.matches('[aria-label]:not([aria-label=""]), [aria-labelledby]'),
    )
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

export const evitementManquant = (document: Document): readonly string[] =>
  document.querySelector('header.fr-header') !== null &&
  document.querySelector('.fr-skiplinks a') === null
    ? ['aucun lien d’évitement']
    : []

const defautsDeStructure = (document: Document): readonly string[] => [
  ...titrePrincipalUnique(document),
  ...sautsDeTitre(document),
  ...navigationsSansNom(document),
  ...zonesSansRole(document),
  ...contenuPrincipalUnique(document),
  ...evitementManquant(document),
  ...defautsDesTableaux(document.body),
  ...textesSansBalise(document.body),
]

const TEXTE_ESPACE =
  '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }'

const espacerLeTexte = (document: Document) => {
  const style = document.createElement('style')
  style.textContent = TEXTE_ESPACE
  document.head.append(style)
}

const defile = (element: Element) =>
  element === element.ownerDocument.documentElement ||
  ['auto', 'scroll'].includes(getComputedStyle(element).overflowX)

const HORS_TABLEAUX_ET_CODE = 'body :not(:has(table, pre))'

const horsTableauxEtCode = (element: Element) =>
  element.closest('table, pre') === null

const debordements = (document: Document): readonly string[] =>
  [
    document.documentElement,
    ...[...document.querySelectorAll(HORS_TABLEAUX_ET_CODE)].filter(
      horsTableauxEtCode,
    ),
  ]
    .filter(
      (element) =>
        estVisible(element) &&
        defile(element) &&
        element.scrollWidth > element.clientWidth + 1,
    )
    .map(
      (element) =>
        `déborde de ${element.scrollWidth - element.clientWidth} px : ${decrire(element)}`,
    )

const debordementsEnTexteEspace = (document: Document): readonly string[] => {
  espacerLeTexte(document)
  return debordements(document).map((defaut) => `en texte espacé, ${defaut}`)
}

const defautsDAxe = (violations: readonly Result[]): readonly string[] =>
  violations.flatMap(({ id, nodes }) =>
    nodes.map(({ html }) => `${id} : ${html}`),
  )

const aLaLargeur = (largeur: number) => (defaut: string) =>
  `à ${largeur} px, ${defaut}`

const controlerALaLargeur = ({
  largeur,
  hauteur,
}: typeof GRAND_ECRAN): void => {
  cy.viewport(largeur, hauteur)
  cy.document()
    .then((document) => defautsDeStructure(document).map(aLaLargeur(largeur)))
    .should('deep.equal', [])
  cy.checkA11y(undefined, { runOnly: REGLES }, (violations) =>
    expect(defautsDAxe(violations).map(aLaLargeur(largeur))).to.deep.equal([]),
  )
}

export const controlerLAccessibilite = (): void => {
  cy.injectAxe({ axeCorePath: AXE })
  controlerALaLargeur(GRAND_ECRAN)
  controlerALaLargeur(PETIT_ECRAN)
  cy.document()
    .then((document) => {
      const texteNormal = debordements(document)
      return texteNormal.length > 0
        ? texteNormal
        : debordementsEnTexteEspace(document)
    })
    .then((defauts) => defauts.map(aLaLargeur(PETIT_ECRAN.largeur)))
    .should('deep.equal', [])
}
