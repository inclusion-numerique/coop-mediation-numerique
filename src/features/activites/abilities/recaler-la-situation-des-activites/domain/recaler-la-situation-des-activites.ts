import { type Result, success } from '@/libraries/result'
import type { UtilisateurId } from '../../../domain'
import type { RecalerLaSituationDesActivitesPorts } from './ports'
import { type ActiviteRecalee, recalageDuMediateur } from './recalage'

// Les dates de modification de main n'ont pas de fuseau, et l'heure exacte
// des écritures de l'Entrepôt est inconnue : on reprend un jour avant la
// dernière exécution réussie. Retraiter une personne ne coûte rien, le
// recalage n'écrivant que ce qui change.
const MARGE_DE_REPRISE_EN_MILLISECONDES = 24 * 60 * 60 * 1000

export type PointDeDepart =
  | { readonly _tag: 'PremierPassage' }
  | { readonly _tag: 'Depuis'; readonly instant: Date }

export type RecalageEffectue = {
  readonly pointDeDepart: PointDeDepart
  readonly mediateursExamines: number
  readonly recalees: readonly ActiviteRecalee[]
}

export const recalerLaSituationDesActivites =
  ({
    mediateursAyantDesActivites,
    emploisModifiesDepuis,
    activitesARecaler,
    calendrierDuMediateur,
    recalerLesActivites,
  }: RecalerLaSituationDesActivitesPorts) =>
  async ({
    pointDeDepart,
  }: {
    readonly pointDeDepart: PointDeDepart
  }): Promise<Result<RecalageEffectue, never>> => {
    const mediateurs: readonly UtilisateurId[] =
      pointDeDepart._tag === 'PremierPassage'
        ? await mediateursAyantDesActivites()
        : await emploisModifiesDepuis(
            new Date(
              pointDeDepart.instant.getTime() -
                MARGE_DE_REPRISE_EN_MILLISECONDES,
            ),
          )

    const parMediateur = await mediateurs.reduce<
      Promise<readonly (readonly ActiviteRecalee[])[]>
    >(async (precedents, utilisateurId) => {
      const recaleesAvant = await precedents
      const recalees = recalageDuMediateur(
        await activitesARecaler(utilisateurId),
        await calendrierDuMediateur(utilisateurId),
      )
      if (recalees.length === 0) return recaleesAvant
      await recalerLesActivites({ utilisateurId, recalees })
      return [...recaleesAvant, recalees]
    }, Promise.resolve([]))

    return success({
      pointDeDepart,
      mediateursExamines: mediateurs.length,
      recalees: parMediateur.flat(),
    })
  }
