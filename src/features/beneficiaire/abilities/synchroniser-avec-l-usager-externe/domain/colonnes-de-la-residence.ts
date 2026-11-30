import type { CommuneResidence } from '@/features/beneficiaire/domain/commune-residence'
import { type EchecTechnique, type Result, success } from '@/libraries/result'
import type { DonneesDeLaFiche, Residence } from './champs-partages'
import type { CommuneDeLAdresse } from './ports'

const colonnes = (
  adresse: string,
  commune: CommuneResidence | null,
): DonneesDeLaFiche => ({
  adresse,
  ...(commune === null
    ? {}
    : {
        commune: commune.commune,
        communeCodePostal: commune.codePostal,
        communeCodeInsee: commune.codeInsee,
      }),
})

export const colonnesDeLaResidence =
  (communeDeLAdresse: CommuneDeLAdresse) =>
  async (
    residence: Residence | null,
  ): Promise<Result<DonneesDeLaFiche, EchecTechnique>> => {
    if (residence === null) return success({})
    if (residence.commune !== null)
      return success(colonnes(residence.adresse, residence.commune))
    const commune = await communeDeLAdresse(residence.adresse)
    return commune.success
      ? success(colonnes(residence.adresse, commune.data))
      : commune
  }
