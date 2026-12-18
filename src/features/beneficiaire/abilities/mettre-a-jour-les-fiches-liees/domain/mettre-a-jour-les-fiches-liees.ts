import type {
  FicheMiseAJour,
  UsagerModifie,
} from '@/features/beneficiaire/domain/champs-partages'
import { donneesRetenues } from '@/features/beneficiaire/domain/fusion-a-trois-voies'
import { avecLaCommuneDeLaResidence } from '@/features/beneficiaire/domain/residence-complete'
import {
  type EchecTechnique,
  type Result,
  reunir,
  success,
} from '@/libraries/result'
import type { MettreAJourLesFichesLieesPorts } from './ports'

export const mettreAJourLesFichesLiees =
  ({
    lireLesFichesLiees,
    mettreAJourLaFiche,
    communeDeLAdresse,
  }: MettreAJourLesFichesLieesPorts) =>
  async ({
    usager,
    maintenant,
  }: {
    readonly usager: UsagerModifie
    readonly maintenant: Date
  }): Promise<
    Result<{ readonly misesAJour: readonly FicheMiseAJour[] }, EchecTechnique>
  > => {
    const fiches = await lireLesFichesLiees({
      rdvUserId: usager.rdvUserId,
      maintenant,
    })

    if (!fiches.success) {
      return fiches
    }

    const misesAJour = reunir(
      await Promise.all(
        fiches.data.map(
          async (fiche): Promise<Result<FicheMiseAJour, EchecTechnique>> => {
            const donnees = await avecLaCommuneDeLaResidence(communeDeLAdresse)(
              donneesRetenues({ usager, fiche, maintenant }),
            )
            return donnees.success
              ? success({ id: fiche.id, donnees: donnees.data })
              : donnees
          },
        ),
      ),
    )

    if (!misesAJour.success) {
      return misesAJour
    }

    const aEcrire = misesAJour.data.filter(
      ({ donnees }) => Object.keys(donnees).length > 0,
    )

    const ecritures = reunir(
      await Promise.all(
        aEcrire.map((miseAJour) =>
          mettreAJourLaFiche({ ...miseAJour, maintenant }),
        ),
      ),
    )

    return ecritures.success ? success({ misesAJour: aEcrire }) : ecritures
  }
