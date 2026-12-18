import { z } from 'zod'
import {
  anneeNaissanceInvalide,
  anneeNaissanceValidation,
} from '@/features/beneficiaire/domain/annee-naissance'
import type { Genre } from '@/features/beneficiaire/domain/genre'
import { genres as genreValues } from '@/features/beneficiaire/domain/genre'
import {
  LONGUEUR_MAXIMALE_DES_NOTES,
  NOTES_TROP_LONGUES,
} from '@/features/beneficiaire/domain/notes'
import { type FeuilleImport, valeurCellule } from './feuille-import'

type Commune = {
  readonly codeInsee: string
  readonly nom: string
  readonly codePostal: string
}

export type CommunesClient = {
  readonly findCommuneByInsee: (code: string) => Commune | null
}

const ParsedBeneficiaireRowSchema = z.object({
  values: z.object({
    nom: z.string().nullish(),
    prenom: z.string().nullish(),
    anneeNaissance: z.union([z.string().nullish(), z.number().nullish()]),
    numeroTelephone: z.string().nullish(),
    communeCodeInsee: z.string().nullish(),
    communeNom: z.string().nullish(),
    communeCodePostal: z.string().nullish(),
    email: z.string().nullish(),
    genre: z.string().nullish(),
    notesSupplementaires: z.string().nullish(),
  }),
  parsed: z.object({
    commune: z
      .object({
        codePostal: z.string(),
        nom: z.string(),
        codeInsee: z.string(),
      })
      .nullable(),
    anneeNaissance: z.number().nullable(),
    genre: z.enum(genreValues).nullable(),
  }),
  errors: z
    .object({
      nom: z.string().optional(),
      prenom: z.string().optional(),
      anneeNaissance: z.string().optional(),
      communeCodeInsee: z.string().optional(),
      communeNom: z.string().optional(),
      communeCodePostal: z.string().optional(),
      numeroTelephone: z.string().optional(),
      email: z.string().optional(),
      genre: z.string().optional(),
      notesSupplementaires: z.string().optional(),
    })
    .nullish(),
})

export type ParsedBeneficiaireRow = z.infer<typeof ParsedBeneficiaireRowSchema>

export const LIGNES_IMPORTEES_MAXIMUM = 5000

export const AnalysisSchema = z.object({
  rows: z.array(ParsedBeneficiaireRowSchema).max(LIGNES_IMPORTEES_MAXIMUM),
  status: z.enum(['ok', 'error']),
})

export type Analysis = z.infer<typeof AnalysisSchema>

const parseGenre = (
  genreRaw: string | null | undefined,
): {
  readonly value?: Genre | null
  readonly error?: string
} => {
  if (!genreRaw) {
    return { value: 'NonCommunique' }
  }

  if (genreRaw.startsWith('F')) {
    return { value: 'Feminin' }
  }
  if (genreRaw.startsWith('M')) {
    return { value: 'Masculin' }
  }
  if (genreRaw.startsWith('N')) {
    return { value: 'NonCommunique' }
  }

  return {
    error: 'Genre invalide. Exemple : Féminin, Masculin ou Non communiqué',
  }
}

const parseAnneeNaissance = (
  anneeNaissanceRaw: number | null | undefined,
  maintenant: Date,
) => {
  if (!anneeNaissanceRaw) {
    return {}
  }

  if (
    !anneeNaissanceValidation(maintenant).safeParse(anneeNaissanceRaw).success
  ) {
    return { error: anneeNaissanceInvalide }
  }

  return { value: anneeNaissanceRaw }
}

const getCellValueAsString = (
  feuille: FeuilleImport,
  rowNumber: number,
  colNumber: number,
): string | null => {
  const valeur = valeurCellule(feuille, rowNumber, colNumber)
  return valeur !== null && valeur !== 0 ? String(valeur).trim() : null
}

const getCellValueAsNumber = (
  feuille: FeuilleImport,
  rowNumber: number,
  colNumber: number,
): number | null => {
  const valeur = valeurCellule(feuille, rowNumber, colNumber)
  const nombre = Number(valeur)
  return valeur !== null && !Number.isNaN(nombre) ? nombre : null
}

const COLONNE = {
  nom: 1,
  prenom: 2,
  anneeNaissance: 3,
  communeNom: 4,
  communeCodeInsee: 5,
  communeCodePostal: 6,
  numeroTelephone: 7,
  email: 8,
  genre: 9,
  notesSupplementaires: 10,
} as const

export const NOMBRE_DE_COLONNES_IMPORTEES = COLONNE.notesSupplementaires

const rowIsEmpty = (feuille: FeuilleImport, rowNumber: number): boolean =>
  Array.from({ length: NOMBRE_DE_COLONNES_IMPORTEES }, (_, index) =>
    getCellValueAsString(feuille, rowNumber, index + 1),
  ).every((valeur) => !valeur)

const designeLaCommune = (
  saisie: string | null,
  { nom, codePostal }: Commune,
): boolean =>
  [nom, `${nom} (${codePostal})`].some(
    (libelle) => libelle.toLocaleLowerCase() === saisie?.toLocaleLowerCase(),
  )

const codesPostauxTries = (codesPostaux: string): string =>
  codesPostaux
    .split(',')
    .map((codePostal) => codePostal.trim())
    .toSorted()
    .join(',')

const memesCodesPostaux = (
  saisie: string | null,
  { codePostal }: Commune,
): boolean =>
  saisie != null && codesPostauxTries(saisie) === codesPostauxTries(codePostal)

const erreursDeLaCommuneTrouvee = (
  commune: Commune | null,
  communeCodePostal: string | null,
  communeNom: string | null,
) =>
  commune
    ? {
        ...(memesCodesPostaux(communeCodePostal, commune)
          ? {}
          : {
              communeCodePostal:
                'Le code postal de la commune ne correspond pas',
            }),
        ...(designeLaCommune(communeNom, commune)
          ? {}
          : { communeNom: 'Le nom de la commune ne correspond pas' }),
      }
    : { communeCodeInsee: 'Code commune non trouvé' }

const parseBeneficiaireRow = (
  feuille: FeuilleImport,
  rowNumber: number,
  communesClient: CommunesClient,
  maintenant: Date,
) => {
  const nom = getCellValueAsString(feuille, rowNumber, COLONNE.nom)
  const prenom = getCellValueAsString(feuille, rowNumber, COLONNE.prenom)
  const anneeNaissance = getCellValueAsNumber(
    feuille,
    rowNumber,
    COLONNE.anneeNaissance,
  )
  const communeNom = getCellValueAsString(
    feuille,
    rowNumber,
    COLONNE.communeNom,
  )
  const communeCodeInsee = getCellValueAsString(
    feuille,
    rowNumber,
    COLONNE.communeCodeInsee,
  )
  const communeCodePostal = getCellValueAsString(
    feuille,
    rowNumber,
    COLONNE.communeCodePostal,
  )
  const numeroTelephone = getCellValueAsString(
    feuille,
    rowNumber,
    COLONNE.numeroTelephone,
  )
  const email = getCellValueAsString(feuille, rowNumber, COLONNE.email)
  const genre = getCellValueAsString(feuille, rowNumber, COLONNE.genre)
  const notesSupplementaires = getCellValueAsString(
    feuille,
    rowNumber,
    COLONNE.notesSupplementaires,
  )

  const commune = communeCodeInsee
    ? communesClient.findCommuneByInsee(communeCodeInsee)
    : null

  const erreursDeCommune = communeCodeInsee
    ? erreursDeLaCommuneTrouvee(commune, communeCodePostal, communeNom)
    : {}

  const parsedGenre = parseGenre(genre)

  const parsedAnneeNaissance = parseAnneeNaissance(anneeNaissance, maintenant)

  const errors: NonNullable<ParsedBeneficiaireRow['errors']> = {
    ...(nom ? {} : { nom: 'Le nom est obligatoire' }),
    ...(prenom ? {} : { prenom: 'Le prénom est obligatoire' }),
    ...erreursDeCommune,
    ...(parsedGenre.error ? { genre: parsedGenre.error } : {}),
    ...(parsedAnneeNaissance.error
      ? { anneeNaissance: parsedAnneeNaissance.error }
      : {}),
    ...((notesSupplementaires?.length ?? 0) > LONGUEUR_MAXIMALE_DES_NOTES
      ? { notesSupplementaires: NOTES_TROP_LONGUES }
      : {}),
  }

  return {
    values: {
      nom,
      prenom,
      anneeNaissance,
      numeroTelephone,
      communeCodeInsee,
      communeNom,
      communeCodePostal,
      email,
      genre,
      notesSupplementaires,
    },
    parsed: {
      genre: parsedGenre.value ?? null,
      commune,
      anneeNaissance: parsedAnneeNaissance.value ?? null,
    },
    ...(Object.keys(errors).length > 0 ? { errors } : {}),
  }
}

export const importBeneficiaireWorksheetName = 'Bénéficiaires'

const premiereLigneBeneficiaires = 4

const numerosLignesBeneficiaires = (
  feuille: FeuilleImport,
): readonly number[] => {
  // Stryker disable next-line MethodExpression: les lignes d'en-tête comptées en trop finissent vides, et la lecture s'arrête à la première ligne vide
  const numerosLignes = feuille
    .slice(premiereLigneBeneficiaires - 1)
    .map((_, index) => premiereLigneBeneficiaires + index)
  const indexPremiereLigneVide = numerosLignes.findIndex((rowNumber) =>
    rowIsEmpty(feuille, rowNumber),
  )
  return indexPremiereLigneVide === -1
    ? numerosLignes
    : numerosLignes.slice(0, indexPremiereLigneVide)
}

export const analyserLaFeuille =
  (communesClient: CommunesClient) =>
  ({
    feuille,
    maintenant,
  }: {
    readonly feuille: FeuilleImport
    readonly maintenant: Date
  }): Analysis => {
    const rows = numerosLignesBeneficiaires(feuille).map((rowNumber) =>
      parseBeneficiaireRow(feuille, rowNumber, communesClient, maintenant),
    )

    return {
      status: rows.some((row) => row.errors) ? 'error' : 'ok',
      rows,
    }
  }

export const AnalyseResponseSchema = z.object({
  analysis: AnalysisSchema,
  id: z.string(),
})

export type AnalyseResponse = z.infer<typeof AnalyseResponseSchema>
