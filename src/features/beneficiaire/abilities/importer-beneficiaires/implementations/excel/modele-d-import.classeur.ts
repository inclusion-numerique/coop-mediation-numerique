import { readFile } from 'node:fs/promises'
import JSZip from 'jszip'
import type {
  CommunesDuModele,
  LigneDeCommune,
  NomDeCommunesHomonymes,
} from '../../domain/communes-du-modele'

const ATTRIBUT_COUNT = /\scount="\d+"/
const ATTRIBUT_UNIQUE_COUNT = /\suniqueCount="\d+"/
const DIMENSION_DE_LA_FEUILLE = /<dimension ref="[^"]*"\/>/

type Cellule = {
  readonly colonne: 'A' | 'B' | 'C' | 'D' | 'E'
  readonly valeur: string
}

const modeleDeBase = new URL('./modele-d-import.classeur.xlsx', import.meta.url)

const feuilleDeSaisie = 'xl/worksheets/sheet1.xml'

const feuilleDesCommunes = 'xl/worksheets/sheet2.xml'

const chainesPartagees = 'xl/sharedStrings.xml'

const premiereLigneDeCommune = 2

const styleDesCommunes = 2

const attributsDUneLigne =
  'customFormat="false" ht="15.75" hidden="false" customHeight="false" outlineLevel="0" collapsed="false"'

const echapper = (texte: string): string =>
  texte
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

const cellulesDeLaLigne = (
  { libelle, codeInsee, codePostal }: LigneDeCommune,
  homonyme: NomDeCommunesHomonymes | undefined,
): readonly Cellule[] => [
  { colonne: 'A', valeur: libelle },
  { colonne: 'B', valeur: codeInsee },
  ...(codePostal === '' ? [] : [{ colonne: 'C' as const, valeur: codePostal }]),
  ...(homonyme === undefined
    ? []
    : [
        { colonne: 'D' as const, valeur: homonyme.nom },
        { colonne: 'E' as const, valeur: homonyme.codesPostaux },
      ]),
]

const lignesDeCellules = ({
  lignes,
  homonymes,
}: CommunesDuModele): readonly (readonly Cellule[])[] =>
  lignes.map((ligne, index) => cellulesDeLaLigne(ligne, homonymes[index]))

const nombreDansLAttribut = (xml: string, attribut: string): number =>
  Number(xml.match(new RegExp(`\\s${attribut}="(\\d+)"`))?.[1] ?? 0)

const indicesDesChaines = (
  valeurs: readonly string[],
  premierIndice: number,
): ReadonlyMap<string, number> =>
  new Map(
    [...new Set(valeurs)].map((valeur, index) => [
      valeur,
      premierIndice + index,
    ]),
  )

const xmlDeLaLigne =
  (indices: ReadonlyMap<string, number>) =>
  (cellules: readonly Cellule[], index: number): string => {
    const numero = premiereLigneDeCommune + index
    const xmlDesCellules = cellules
      .map(
        ({ colonne, valeur }) =>
          `<c r="${colonne}${numero}" s="${styleDesCommunes}" t="s"><v>${indices.get(valeur)}</v></c>`,
      )
      .join('')
    return `<row r="${numero}" ${attributsDUneLigne}>${xmlDesCellules}</row>`
  }

const avecLesNouvellesChaines = (
  xml: string,
  indices: ReadonlyMap<string, number>,
  references: number,
): string =>
  xml
    .replace(
      ATTRIBUT_COUNT,
      ` count="${nombreDansLAttribut(xml, 'count') + references}"`,
    )
    .replace(
      ATTRIBUT_UNIQUE_COUNT,
      ` uniqueCount="${nombreDansLAttribut(xml, 'uniqueCount') + indices.size}"`,
    )
    .replace(
      '</sst>',
      `${[...indices.keys()]
        .map(
          (valeur) =>
            `<si><t xml:space="preserve">${echapper(valeur)}</t></si>`,
        )
        .join('')}</sst>`,
    )

const avecLesLignes = (
  xml: string,
  lignes: readonly string[],
  derniereLigne: number,
): string =>
  xml
    .replace(
      DIMENSION_DE_LA_FEUILLE,
      `<dimension ref="A1:XFD${derniereLigne}"/>`,
    )
    .replace('</sheetData>', `${lignes.join('')}</sheetData>`)

const avecLaListeDesCommunesJusquA = (
  xml: string,
  derniereLigne: number,
): string =>
  xml.replaceAll(
    /Communes!\$A\$2:\$A\$\d+/g,
    `Communes!$A$${premiereLigneDeCommune}:$A$${derniereLigne}`,
  )

const lirePartie = (zip: JSZip, nom: string): Promise<string> => {
  const partie = zip.file(nom)
  return partie === null
    ? Promise.reject(new Error(`Le modèle d'import n'a pas de partie ${nom}`))
    : partie.async('string')
}

export const modeleDImport = async (
  communes: CommunesDuModele,
): Promise<Buffer> => {
  const zip = await JSZip.loadAsync(await readFile(modeleDeBase))
  const [saisie, listeDesCommunes, chaines] = await Promise.all([
    lirePartie(zip, feuilleDeSaisie),
    lirePartie(zip, feuilleDesCommunes),
    lirePartie(zip, chainesPartagees),
  ])
  const cellules = lignesDeCellules(communes)
  const valeurs = cellules.flat().map(({ valeur }) => valeur)
  const indices = indicesDesChaines(
    valeurs,
    nombreDansLAttribut(chaines, 'uniqueCount'),
  )
  const derniereLigne = premiereLigneDeCommune + cellules.length - 1

  return zip
    .file(feuilleDeSaisie, avecLaListeDesCommunesJusquA(saisie, derniereLigne))
    .file(
      feuilleDesCommunes,
      avecLesLignes(
        listeDesCommunes,
        cellules.map(xmlDeLaLigne(indices)),
        derniereLigne,
      ),
    )
    .file(
      chainesPartagees,
      avecLesNouvellesChaines(chaines, indices, valeurs.length),
    )
    .generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
}
