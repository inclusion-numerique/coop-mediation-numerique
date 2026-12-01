import { fusionnerBeneficiaires } from '@/features/beneficiaire/abilities/fusionner-beneficiaires/domain/fusionner-beneficiaires'
import {
  enregistrerLaFusion,
  lireLesBeneficiairesAFusionner,
} from '@/features/beneficiaire/abilities/fusionner-beneficiaires/implementations/prisma/index'
import { fusionnerLesFichesLieesEnDouble } from '@/features/beneficiaire/abilities/fusionner-les-fiches-liees-en-double/domain/fusionner-les-fiches-liees-en-double'
import {
  delierUneFiche,
  lireLesGroupesDeDoublons,
} from '@/features/beneficiaire/abilities/fusionner-les-fiches-liees-en-double/implementations/prisma/index'
import { BeneficiaireId } from '@/features/beneficiaire/domain/beneficiaire-id'
import { output } from '@/libraries/console'
import type { FusionnerLesFichesRdvspEnDoubleJob } from './fusionner-les-fiches-rdvsp-en-double.job'

const fusionner = fusionnerLesFichesLieesEnDouble({
  lireLesGroupesDeDoublons,
  fusionnerUneFiche: fusionnerBeneficiaires({
    lireLesBeneficiairesAFusionner,
    enregistrerLaFusion,
  }),
  delierUneFiche,
})

const fiches = (ids: readonly string[]) => ids.map(BeneficiaireId)

export const executeFusionnerLesFichesRdvspEnDouble = async (
  job: FusionnerLesFichesRdvspEnDoubleJob,
) => {
  const simuler = job.payload?.simuler ?? true
  const separations = (job.payload?.separations ?? []).map(
    ({ liee, deliees }) => ({
      liee: fiches(liee),
      deliees: deliees.map(fiches),
    }),
  )

  const releve = await fusionner({
    simuler,
    separations,
    maintenant: new Date(),
  })

  if (!releve.success) {
    throw new Error(
      `Fusion des fiches en double interrompue : ${JSON.stringify(releve.error)}`,
    )
  }

  output(
    `${simuler ? 'Simulation' : 'Fusion'} : ${releve.data.groupes} groupes de fiches en double, ${releve.data.fichesFusionnees} fiches fusionnées, ${releve.data.deliaisons.length} fiches déliées`,
  )

  return { simuler, ...releve.data }
}
