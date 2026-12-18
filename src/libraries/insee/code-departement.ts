import { z } from 'zod'
import { defineModel, type Model } from '@/libraries/model'
import type { CodeInsee } from './code-insee'

const CODE_ULTRAMARIN = /^9[78]/

export const CodeDepartement = defineModel(
  z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(?:\d{2}|2[AB]|9[78]\d)$/)
    .brand<'CodeDepartement'>(),
)

export type CodeDepartement = Model.TypeOf<typeof CodeDepartement>

const LONGUEUR_D_UN_CODE_DE_DEPARTEMENT_ULTRAMARIN = 3

const estUltramarin = (codeInsee: CodeInsee): boolean =>
  CODE_ULTRAMARIN.test(codeInsee)

export const codeDepartementDuCodeInsee = (
  codeInsee: CodeInsee,
): CodeDepartement =>
  CodeDepartement(
    codeInsee.slice(
      0,
      estUltramarin(codeInsee)
        ? LONGUEUR_D_UN_CODE_DE_DEPARTEMENT_ULTRAMARIN
        : 2,
    ),
  )

export const motifDuDepartementDansLeCodeInsee =
  '^(97[0-9]|98[0-9]|[0-9]{2}|2[AB])'
