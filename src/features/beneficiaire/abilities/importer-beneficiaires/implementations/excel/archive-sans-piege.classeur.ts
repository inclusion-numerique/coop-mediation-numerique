import { Readable } from 'node:stream'
import JSZip, { type JSZipObject } from 'jszip'
import { OCTETS_PAR_MIO } from '@/libraries/nombre'

const FICHIERS_MAXIMUM = 200

const TAILLE_DECOMPRESSEE_MAXIMALE_EN_MIO = 30

const TAILLE_DECOMPRESSEE_MAXIMALE =
  TAILLE_DECOMPRESSEE_MAXIMALE_EN_MIO * OCTETS_PAR_MIO

const CELLULES_MAXIMUM = 300_000

const CELLULE = /<c[\s/>]/g

const NOMS_DEFINIS = /<definedNames[\s\S]*<\/definedNames\s*>/

const estLeClasseur = (nom: string): boolean => nom.endsWith('xl/workbook.xml')

const lire = async (
  fichier: JSZipObject,
  placeRestante: number,
): Promise<Buffer> => {
  const { morceaux } = await new Readable()
    .wrap(fichier.nodeStream())
    .reduce<{ readonly morceaux: readonly Buffer[]; readonly taille: number }>(
      (lu, morceau: Buffer) => {
        const taille = lu.taille + morceau.length
        if (taille > placeRestante) {
          throw new Error(
            'Le classeur est trop volumineux une fois décompressé',
          )
        }
        return { morceaux: [...lu.morceaux, morceau], taille }
      },
      { morceaux: [], taille: 0 },
    )
  return Buffer.concat(morceaux)
}

const nombreDeCellules = (contenu: Buffer): number =>
  contenu.toString('latin1').match(CELLULE)?.length ?? 0

const sansNomsDefinis = (contenu: Buffer): string =>
  contenu.toString('utf8').replace(NOMS_DEFINIS, '')

export const archiveSansPiege = async (data: Buffer): Promise<Buffer> => {
  const archive = await JSZip.loadAsync(data)
  const fichiers = Object.values(archive.files).filter(({ dir }) => !dir)
  if (fichiers.length > FICHIERS_MAXIMUM) {
    throw new Error('Le classeur contient trop de fichiers')
  }

  const { saine } = await fichiers.reduce(
    async (precedent, fichier) => {
      const { saine, place } = await precedent
      const contenu = await lire(fichier, place)
      if (nombreDeCellules(contenu) > CELLULES_MAXIMUM) {
        throw new Error('Le classeur contient trop de cellules')
      }
      return {
        saine: saine.file(
          fichier.name,
          estLeClasseur(fichier.name) ? sansNomsDefinis(contenu) : contenu,
        ),
        place: place - contenu.length,
      }
    },
    Promise.resolve({
      saine: new JSZip(),
      place: TAILLE_DECOMPRESSEE_MAXIMALE,
    }),
  )
  return saine.generateAsync({ type: 'nodebuffer', compression: 'STORE' })
}
