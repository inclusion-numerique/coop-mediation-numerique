import { afterEach, expect, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'

const LARGEUR = 1200
const HAUTEUR = 900
const SANS_REFERENCE = /No existing reference screenshot found/

vi.useFakeTimers({
  toFake: ['Date'],
  now: new Date('2026-06-15T10:00:00.000Z'),
})

const hauteurDeLaPage = () =>
  Math.max(HAUTEUR, document.documentElement.scrollHeight)

const hauteurStable = async (precedente = 0): Promise<number> => {
  await new Promise((resolve) => setTimeout(resolve, 100))
  const hauteur = hauteurDeLaPage()
  return hauteur === precedente ? hauteur : hauteurStable(hauteur)
}

const ignorerUneNouvelleStory = (erreur: Error) => {
  if (!SANS_REFERENCE.test(erreur.message)) throw erreur
}

afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') return

  await document.fonts.ready
  await userEvent.unhover(document.body)
  await page.viewport(LARGEUR, await hauteurStable())
  await expect(page.elementLocator(document.documentElement))
    .toMatchScreenshot()
    .catch(ignorerUneNouvelleStory)
  await page.viewport(LARGEUR, HAUTEUR)
})
