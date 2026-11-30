import { type EchecTechnique, type Result, success } from '@/libraries/result'
import type { FicheMiseAJour, UsagerModifie } from './champs-partages'
import { colonnesDeLaResidence } from './colonnes-de-la-residence'
import { donneesRetenues } from './fusion-a-trois-voies'
import type { MettreAJourDepuisLUsagerExternePorts } from './ports'

export const premierEchec = <T>(
  resultats: readonly Result<T, EchecTechnique>[],
): Result<readonly T[], EchecTechnique> =>
  resultats.reduce<Result<readonly T[], EchecTechnique>>((acquis, resultat) => {
    if (!acquis.success) return acquis
    return resultat.success
      ? success([...acquis.data, resultat.data])
      : resultat
  }, success([]))

export const mettreAJourDepuisLUsagerExterne =
  ({
    lireLesFichesLiees,
    mettreAJourLaFiche,
    communeDeLAdresse,
  }: MettreAJourDepuisLUsagerExternePorts) =>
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

    if (!fiches.success) return fiches

    const residenceComplete = colonnesDeLaResidence(communeDeLAdresse)

    const misesAJour = premierEchec(
      await Promise.all(
        fiches.data.map(
          async (fiche): Promise<Result<FicheMiseAJour, EchecTechnique>> => {
            const { donnees, residence } = donneesRetenues({
              usager,
              fiche,
              maintenant,
            })
            const colonnesResidence = await residenceComplete(residence)
            return colonnesResidence.success
              ? success({
                  id: fiche.id,
                  donnees: { ...donnees, ...colonnesResidence.data },
                })
              : colonnesResidence
          },
        ),
      ),
    )

    if (!misesAJour.success) return misesAJour

    const aEcrire = misesAJour.data.filter(
      ({ donnees }) => Object.keys(donnees).length > 0,
    )

    const ecritures = premierEchec(
      await Promise.all(
        aEcrire.map((miseAJour) =>
          mettreAJourLaFiche({ ...miseAJour, maintenant }),
        ),
      ),
    )

    return ecritures.success ? success({ misesAJour: aEcrire }) : ecritures
  }
