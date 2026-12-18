import { MILLISECONDES_PAR_JOUR } from '@/libraries/date'
import { type Result, success } from '@/libraries/result'
import type { ActiviteRecalee, UtilisateurId } from '../../../domain'
import type { RecalerLaSituationDesActivitesPorts } from './ports'
import { recalageDuMediateur } from './recalage'

// Les dates de modification de main n'ont pas de fuseau, et l'heure exacte
// des écritures de l'Entrepôt est inconnue : on reprend un jour avant la
// dernière exécution réussie. Retraiter une personne ne coûte rien, le
// recalage n'écrivant que ce qui change.
const MARGE_DE_REPRISE_EN_MILLISECONDES = MILLISECONDES_PAR_JOUR

export type PointDeDepart =
  | { readonly _tag: 'PremierPassage' }
  | { readonly _tag: 'Depuis'; readonly instant: Date }

export type ActivitesRecalees = {
  readonly statuts: number
  readonly employeuses: number
  readonly communesRattachees: number
}

export type RecalageEffectue = {
  readonly pointDeDepart: PointDeDepart
  readonly mediateursExamines: number
  readonly recalees: ActivitesRecalees
}

const aucuneActiviteRecalee: ActivitesRecalees = {
  statuts: 0,
  employeuses: 0,
  communesRattachees: 0,
}

const nombre = (
  recalees: readonly ActiviteRecalee[],
  critere: (recalee: ActiviteRecalee) => boolean,
): number => recalees.filter(critere).length

const ajouter = (
  total: ActivitesRecalees,
  recalees: readonly ActiviteRecalee[],
): ActivitesRecalees => ({
  statuts:
    total.statuts +
    nombre(
      recalees,
      ({ avant, apres }) =>
        avant.conseillerNumerique !== apres.conseillerNumerique,
    ),
  employeuses:
    total.employeuses +
    nombre(
      recalees,
      ({ avant, apres }) => avant.employeuse !== apres.employeuse,
    ),
  communesRattachees:
    total.communesRattachees +
    nombre(
      recalees,
      (recalee) =>
        recalee._tag === 'Saisie' &&
        recalee.communeADistance._tag === 'Rattachee',
    ),
})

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

    const recalees = await mediateurs.reduce<Promise<ActivitesRecalees>>(
      async (precedent, utilisateurId) => {
        const total = await precedent
        const recaleesDuMediateur = recalageDuMediateur(
          await activitesARecaler(utilisateurId),
          await calendrierDuMediateur(utilisateurId),
        )
        if (recaleesDuMediateur.length === 0) {
          return total
        }
        await recalerLesActivites({
          utilisateurId,
          recalees: recaleesDuMediateur,
        })
        return ajouter(total, recaleesDuMediateur)
      },
      Promise.resolve(aucuneActiviteRecalee),
    )

    return success({
      pointDeDepart,
      mediateursExamines: mediateurs.length,
      recalees,
    })
  }
