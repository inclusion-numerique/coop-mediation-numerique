import { type EchecTechnique, type Result, success } from '@/libraries/result'
import type { Adresse } from './adresse'
import type { DonneesDeLaFiche } from './champs-partages'
import type { CommuneResidence } from './commune-residence'

export type CommuneDeLAdresse = (
  adresse: Adresse,
) => Promise<Result<CommuneResidence | null, EchecTechnique>>

export const avecLaCommuneDeLaResidence =
  (communeDeLAdresse: CommuneDeLAdresse) =>
  async (
    donnees: DonneesDeLaFiche,
  ): Promise<Result<DonneesDeLaFiche, EchecTechnique>> => {
    const { residence } = donnees
    if (residence === undefined || residence.commune !== null) {
      return success(donnees)
    }
    const commune = await communeDeLAdresse(residence.adresse)
    return commune.success
      ? success({
          ...donnees,
          residence: { adresse: residence.adresse, commune: commune.data },
        })
      : commune
  }
