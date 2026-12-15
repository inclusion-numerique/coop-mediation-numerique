import { glob, mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { getDirname } from '@/libraries/chemins'
import { output, outputError } from '@/libraries/console'
import { pagesDuSite, pagesSansTitre } from './pages-du-site'

const SRC = path.resolve(getDirname(import.meta.url), '../..')
const DOSSIER_DES_PAGES = path.join(SRC, 'app')
const DOSSIER_GENERE = path.join(SRC, 'generated')

const fichiers = await Promise.all(
  (await Array.fromAsync(glob('**/page.tsx', { cwd: DOSSIER_DES_PAGES }))).map(
    async (fichier) => ({
      fichier,
      source: await readFile(path.join(DOSSIER_DES_PAGES, fichier), 'utf8'),
    }),
  ),
)

const sansTitre = pagesSansTitre(fichiers)

if (sansTitre.length > 0) {
  outputError(
    `Ces pages n’ont pas de titre, exporter metadata ou generateMetadata :\n${sansTitre.join('\n')}`,
  )
  process.exit(1)
}

const pages = pagesDuSite(fichiers)

await mkdir(DOSSIER_GENERE, { recursive: true })
await writeFile(
  path.join(DOSSIER_GENERE, 'plan-du-site.ts'),
  `export const PAGES_DU_SITE = ${JSON.stringify(pages, null, 2)} as const\n`,
)

output(`✓ ${pages.length} pages au plan du site`)
