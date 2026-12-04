import { recalerLaSituationDesActivites } from '@/features/activites/abilities/recaler-la-situation-des-activites/domain/recaler-la-situation-des-activites'
import { activitesARecaler } from '@/features/activites/abilities/recaler-la-situation-des-activites/implementations/prisma/activites-a-recaler.query'
import { calendrierDesContratsDepuis } from '@/features/activites/abilities/recaler-la-situation-des-activites/implementations/prisma/calendrier-des-contrats.transfer'
import { mediateursAyantDesActivites } from '@/features/activites/abilities/recaler-la-situation-des-activites/implementations/prisma/mediateurs-ayant-des-activites.query'
import { recalerLesActivites } from '@/features/activites/abilities/recaler-la-situation-des-activites/implementations/prisma/recaler-les-activites.mutation'
import { UtilisateurId } from '@/features/activites/domain'
import { UtilisateurId as UtilisateurIdDeLEmployeuse } from '@/features/employeuse/domain'
import { contratALaDate } from '@/features/employeuse/domain/situation/contrat-a-la-date'
import { lireLEmploiActuel } from '@/features/employeuse/implementations/prisma/emploi-actuel.query'
import { emploisModifiesDepuis } from '@/features/employeuse/implementations/prisma/emplois-modifies-depuis.query'
import { output } from '@/libraries/console'
import { derniereExecutionReussie } from '../derniere-execution-reussie'
import type { JobExecutor } from '../jobs'

const recaler = recalerLaSituationDesActivites({
  mediateursAyantDesActivites,
  emploisModifiesDepuis: async (depuis) =>
    (await emploisModifiesDepuis(depuis)).map((id) => UtilisateurId(id)),
  activitesARecaler,
  calendrierDuMediateur: async (utilisateurId) => {
    const emploi = await lireLEmploiActuel(
      UtilisateurIdDeLEmployeuse(utilisateurId),
    )
    return calendrierDesContratsDepuis((instant) =>
      contratALaDate(emploi?.contrats ?? [], instant),
    )
  },
  recalerLesActivites,
})

export const executeRecalerLaSituationDesActivites: JobExecutor<
  'recaler-la-situation-des-activites'
> = async (job) => {
  const derniere = job.payload?.complet
    ? null
    : await derniereExecutionReussie('recaler-la-situation-des-activites')

  const { data } = await recaler({
    pointDeDepart:
      derniere === null
        ? { _tag: 'PremierPassage' }
        : { _tag: 'Depuis', instant: derniere },
  })

  const statutsRecales = data.recalees.filter(
    ({ avant, apres }) =>
      avant.conseillerNumerique !== apres.conseillerNumerique,
  ).length
  const employeusesRecalees = data.recalees.filter(
    ({ avant, apres }) => avant.employeuse !== apres.employeuse,
  ).length

  output(
    `${data.mediateursExamines} médiateurs examinés, ${statutsRecales} statuts et ${employeusesRecalees} employeuses recalés`,
  )

  return {
    success: true,
    pointDeDepart:
      data.pointDeDepart._tag === 'Depuis'
        ? data.pointDeDepart.instant.toISOString()
        : 'premier passage',
    mediateursExamines: data.mediateursExamines,
    statutsRecales,
    employeusesRecalees,
  }
}
