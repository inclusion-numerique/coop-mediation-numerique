import { afterEach } from 'vitest'
import { commands } from 'vitest/browser'

const enDocument = (contenu: string) =>
  `<!DOCTYPE html><html lang="fr"><head><title>Story</title></head><body>${contenu}</body></html>`

const nomDeFichier = (nom: string) => nom.replaceAll(/[^\p{L}\d]+/gu, '-')

afterEach(async ({ task }) => {
  if (task.result?.state === 'fail') return

  await commands.writeFile(
    `bilan-stories/html/${nomDeFichier(`${task.file.name} ${task.name}`)}.html`,
    enDocument(document.body.innerHTML),
  )
})
