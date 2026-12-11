import { MotionGlobalConfig } from 'motion/react'
import { afterEach, expect, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

const SANS_REFERENCE = /No existing reference screenshot found/
const CALME_EN_MS = 100
const ATTENTE_MAXIMALE_EN_MS = 3000

vi.useFakeTimers({
  toFake: ['Date'],
  now: new Date('2026-06-15T10:00:00.000Z'),
})

MotionGlobalConfig.skipAnimations = true

const pause = (duree: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, duree))

const prochainChangement = () => {
  const { promise, resolve } = Promise.withResolvers<'change'>()
  const observateur = new MutationObserver(() => resolve('change'))
  observateur.observe(document.documentElement, {
    attributes: true,
    characterData: true,
    childList: true,
    subtree: true,
  })
  return { promise, arreter: () => observateur.disconnect() }
}

const pageCalme = async (echeance: number): Promise<void> => {
  const changement = prochainChangement()
  const issue = await Promise.race([pause(CALME_EN_MS), changement.promise])
  changement.arreter()
  if (issue === 'change' && performance.now() < echeance)
    await pageCalme(echeance)
}

const imagesChargees = () =>
  Promise.race([
    Promise.allSettled([...document.images].map((image) => image.decode())),
    pause(ATTENTE_MAXIMALE_EN_MS),
  ])

const pagePrete = () => pageCalme(performance.now() + ATTENTE_MAXIMALE_EN_MS)

const afficherLaPageEntiere = async (): Promise<void> => {
  const hauteur = document.documentElement.scrollHeight
  if (hauteur <= window.innerHeight) return
  await page.viewport(window.innerWidth, hauteur)
  await imagesChargees()
  await pagePrete()
}

const ignorerUneNouvelleStory = (erreur: Error) => {
  if (!SANS_REFERENCE.test(erreur.message)) throw erreur
}

const porteUnScenario = (contexte: object): boolean =>
  'story' in contexte &&
  (contexte.story as { tags: readonly string[] }).tags.includes('interaction')

afterEach(async (contexte) => {
  if (contexte.task.result?.state === 'fail') return
  if (porteUnScenario(contexte)) return

  await document.fonts.ready
  await userEvent.unhover(document.body)
  await pagePrete()
  await afficherLaPageEntiere()
  await expect(page.elementLocator(document.documentElement))
    .toMatchScreenshot()
    .catch(ignorerUneNouvelleStory)
})
