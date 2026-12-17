import axe from 'axe-core'
import { page, userEvent } from 'vitest/browser'
import { apresChaqueStory } from './apres-chaque-story'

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
  verifier: () => Promise<T>,
): Promise<T> => {
  const style = document.createElement('style')
  style.textContent = contenu
  document.head.append(style)
  await miseEnPageFinie()
  return verifier().finally(() => style.remove())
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
  if (largeur <= LARGEUR_REDUITE + 1) return []
  const responsable = [...document.body.querySelectorAll('*')].find(depasse)
  return [
    `déborde à ${LARGEUR_REDUITE} px${condition} (${largeur} px) : ${responsable === undefined ? 'élément introuvable' : decrire(responsable)}`,
  ]
}

const debordementsSurPetitEcran = async (): Promise<readonly string[]> => {
  const { innerWidth, innerHeight } = window
  await page.viewport(LARGEUR_REDUITE, innerHeight)
  return avecLeStyle(MARGES_D_UNE_PAGE, async () => {
    const texteNormal = debordement('')
    if (texteNormal.length > 0) return texteNormal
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

const coupuresDuTexteEspace = async (): Promise<readonly string[]> => {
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

const defile = (element: Element) =>
  element.scrollWidth > element.clientWidth ||
  element.scrollHeight > element.clientHeight

const sansNomOuSansRole = (element: Element) => {
  axe.setup(document.body)
  const role = axe.commons.aria.getRoleType(element)
  const nom = axe.commons.text.accessibleText(element)
  axe.teardown()
  return nom === '' || (role === null && !element.matches('iframe'))
}

const arretsDeTabulation = async (
  parcourus: readonly Element[] = [],
): Promise<readonly Element[]> => {
  await userEvent.tab()
  const { activeElement } = document
  if (activeElement === null || activeElement === document.body)
    return parcourus
  if (activeElement === parcourus.at(-1) && parcourus.length < ARRETS_MAXIMUM)
    return arretsDeTabulation([...parcourus, activeElement])
  if (parcourus.includes(activeElement) || parcourus.length >= ARRETS_MAXIMUM)
    return parcourus
  return arretsDeTabulation([...parcourus, activeElement])
}

const arretsInutiles = async (): Promise<readonly string[]> => {
  const { activeElement } = document
  if (
    activeElement instanceof HTMLElement &&
    activeElement.closest('[role="dialog"]') === null
  )
    activeElement.blur()
  return [...new Set(await arretsDeTabulation())]
    .filter((element) => element.isConnected && !defile(element))
    .filter(sansNomOuSansRole)
    .map(
      (element) =>
        `arrêt de tabulation sans nom ou sans rôle : ${decrire(element)}`,
    )
}

apresChaqueStory(async ({ file }) => {
  if (EN_DEROGATION.some((fin) => file.name.endsWith(fin))) return

  const defauts = [
    ...(await contrastesEnThemeSombre()),
    ...(await debordementsSurPetitEcran()),
    ...(await coupuresDuTexteEspace()),
    ...(await arretsInutiles()),
  ]
  if (defauts.length > 0)
    throw new Error(`Accessibilité\n${defauts.join('\n')}`)
})
