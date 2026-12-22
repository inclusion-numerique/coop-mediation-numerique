import axe from 'axe-core'
import { page, userEvent } from 'vitest/browser'
import { defautsDesTableaux, textesSansBalise } from '../e2e/support/balisage'
import { apresChaqueStory } from './apres-chaque-story'
import { defautDuContour, defile } from './contour-du-focus'

const LARGEUR_REDUITE = 320
const MARGES_D_UNE_PAGE =
  'body { margin: 0 !important; padding: 0 16px !important; }'
const TEXTE_ESPACE =
  '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }'
const ATTENTE_MAXIMALE_EN_MS = 1000

const ARRETS_MAXIMUM = 150
const EN_DEROGATION = [
  '.email.stories.tsx',
  '/DocumentationDeLApiPage.stories.tsx',
]

const pause = (duree: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, duree))

const imageSuivante = () =>
  new Promise((resolve) => requestAnimationFrame(resolve))

const animationsFinies = () =>
  Promise.race([
    Promise.allSettled(
      document
        .getAnimations()
        .filter(
          ({ effect }) =>
            effect?.getComputedTiming().iterations !== Number.POSITIVE_INFINITY,
        )
        .map(({ finished }) => finished),
    ),
    pause(ATTENTE_MAXIMALE_EN_MS),
  ])

const miseEnPageFinie = async () => {
  await imageSuivante()
  await imageSuivante()
  await animationsFinies()
}

const decrire = (element: Element) =>
  element.outerHTML.replaceAll(/\s+/g, ' ').slice(0, 160)

const avecLeStyle = async <T>(
  contenu: string,
  verifier: () => T | Promise<T>,
): Promise<T> => {
  const style = document.createElement('style')
  style.textContent = contenu
  document.head.append(style)
  await miseEnPageFinie()
  return Promise.resolve()
    .then(verifier)
    .finally(() => style.remove())
}

const contrastesEnThemeSombre = async (): Promise<readonly string[]> => {
  const racine = document.documentElement
  const theme = racine.getAttribute('data-fr-theme') ?? 'light'
  racine.setAttribute('data-fr-theme', 'dark')
  await miseEnPageFinie()
  const { violations } = await axe
    .run(document.body, { runOnly: ['color-contrast'] })
    .finally(() => racine.setAttribute('data-fr-theme', theme))

  return violations
    .flatMap(({ nodes }) => nodes)
    .map(
      ({ html, any }) =>
        `contraste insuffisant en thème sombre : ${html} ${any[0]?.message ?? ''}`,
    )
}

const depasse = (element: Element) => {
  const { width, right } = element.getBoundingClientRect()
  return width > 1 && right > LARGEUR_REDUITE + 1
}

const debordement = (condition: string): readonly string[] => {
  const largeur = document.documentElement.scrollWidth
  if (largeur <= LARGEUR_REDUITE + 1) {
    return []
  }
  const responsable = [...document.body.querySelectorAll('*')].find(depasse)
  return [
    `déborde à ${LARGEUR_REDUITE} px${condition} (${largeur} px) : ${responsable === undefined ? 'élément introuvable' : decrire(responsable)}`,
  ]
}

const debordementsSurPetitEcran = async (): Promise<readonly string[]> => {
  const { innerWidth, innerHeight } = window
  await page.viewport(LARGEUR_REDUITE, innerHeight)
  return avecLeStyle(MARGES_D_UNE_PAGE, () => {
    const texteNormal = debordement('')
    if (texteNormal.length > 0) {
      return texteNormal
    }
    return avecLeStyle(TEXTE_ESPACE, async () =>
      debordement(' avec un texte espacé'),
    )
  }).finally(() => page.viewport(innerWidth, innerHeight))
}

const coupe = (element: Element) => {
  const { overflowX, overflowY, visibility } = getComputedStyle(element)
  const masque = /hidden|clip/
  return (
    visibility !== 'hidden' &&
    element.clientWidth > 2 &&
    element.textContent?.trim() !== '' &&
    element.closest('svg, .fr-sr-only, [aria-hidden="true"]') === null &&
    ((masque.test(overflowX) &&
      element.scrollWidth > element.clientWidth + 2) ||
      (masque.test(overflowY) &&
        element.scrollHeight > element.clientHeight + 2))
  )
}

const textesCoupes = () =>
  [...document.body.querySelectorAll('*')].filter(coupe)

const coupuresDuTexteEspace = (): Promise<readonly string[]> => {
  const dejaCoupes = new Set(textesCoupes())
  return avecLeStyle(TEXTE_ESPACE, async () =>
    textesCoupes()
      .filter((element) => !dejaCoupes.has(element))
      .map(
        (element) =>
          `texte coupé quand son espacement augmente : ${decrire(element)}`,
      ),
  )
}

const sansNomOuSansRole = (element: Element) => {
  axe.setup(document.body)
  const role = axe.commons.aria.getRoleType(element)
  const nom = axe.commons.text.accessibleText(element)
  axe.teardown()
  return nom === '' || (role === null && !element.matches('iframe'))
}

type Arret = { readonly element: Element; readonly defaut: string | undefined }

const defautDeLArret = (element: Element): string | undefined => {
  if (element.matches('iframe') || defile(element)) {
    return undefined
  }
  return sansNomOuSansRole(element)
    ? 'sans nom ou sans rôle'
    : defautDuContour(element)
}

const arretsDeTabulation = async (
  parcourus: readonly Arret[] = [],
): Promise<readonly Arret[]> => {
  await userEvent.tab()
  const { activeElement: element } = document
  if (
    element === null ||
    element === document.body ||
    parcourus.length >= ARRETS_MAXIMUM
  ) {
    return parcourus
  }
  if (element === parcourus.at(-1)?.element) {
    return arretsDeTabulation([...parcourus, { element, defaut: undefined }])
  }
  if (parcourus.some((arret) => arret.element === element)) {
    return parcourus
  }
  return arretsDeTabulation([
    ...parcourus,
    { element, defaut: defautDeLArret(element) },
  ])
}

const arretsEnDefaut = async (): Promise<readonly string[]> => {
  const { activeElement } = document
  if (
    activeElement instanceof HTMLElement &&
    activeElement.closest('[role="dialog"]') === null
  ) {
    activeElement.blur()
  }
  return (await arretsDeTabulation()).flatMap(({ element, defaut }) =>
    defaut === undefined
      ? []
      : [`arrêt de tabulation ${defaut} : ${decrire(element)}`],
  )
}

apresChaqueStory(async ({ file }) => {
  if (EN_DEROGATION.some((fin) => file.name.endsWith(fin))) {
    return
  }

  const defauts = [
    ...textesSansBalise(document.body),
    ...defautsDesTableaux(document.body),
    ...(await contrastesEnThemeSombre()),
    ...(await debordementsSurPetitEcran()),
    ...(await coupuresDuTexteEspace()),
    ...(await arretsEnDefaut()),
  ]
  if (defauts.length > 0) {
    throw new Error(`Accessibilité\n${defauts.join('\n')}`)
  }
})
