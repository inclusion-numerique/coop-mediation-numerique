import { communeDeLAdresse } from '@/features/beneficiaire/abilities/creer-ou-fusionner-depuis-usager-externe/implementations/ban/commune-de-l-adresse.query'
import { alignerLesFiches } from '@/features/beneficiaire/abilities/synchroniser-avec-l-usager-externe/domain/aligner-les-fiches'
import { lireUnePageDeFichesLiees } from '@/features/beneficiaire/abilities/synchroniser-avec-l-usager-externe/implementations/prisma/fiches-a-aligner.query'
import { mettreAJourLaFiche } from '@/features/beneficiaire/abilities/synchroniser-avec-l-usager-externe/implementations/prisma/mettre-a-jour-la-fiche.mutation'
import { usagerPourAlignement } from '@/features/beneficiaire/abilities/synchroniser-avec-l-usager-externe/implementations/rdv-service-public/usager-pour-alignement.transfer'
import { UsagerId } from '@/features/rdvsp/domain/identifiants/usager-id'
import { lireLesUsagers } from '@/features/rdvsp/implementations/prisma/usagers-lus.query'
import { output } from '@/libraries/console'
import { success } from '@/libraries/result'
import type { AlignerLesFichesRdvspJob } from './aligner-les-fiches-rdvsp.job'

const TAILLE_DES_PAGES = 500

const aligner = alignerLesFiches({
  lireUnePageDeFiches: lireUnePageDeFichesLiees,
  lireLesUsagers: async ({ rdvUserIds, maintenant }) => {
    const usagers = await lireLesUsagers(rdvUserIds.map(UsagerId))
    return usagers.success
      ? success(usagers.data.map(usagerPourAlignement(maintenant)))
      : usagers
  },
  mettreAJourLaFiche,
  communeDeLAdresse,
})

export const executeAlignerLesFichesRdvsp = async (
  job: AlignerLesFichesRdvspJob,
) => {
  const simuler = job.payload?.simuler ?? true

  const releve = await aligner({
    simuler,
    taille: TAILLE_DES_PAGES,
    maintenant: new Date(),
  })

  if (!releve.success) {
    throw new Error(`Alignement des fiches interrompu : ${releve.error.cause}`)
  }

  output(
    `${simuler ? 'Simulation' : 'Alignement'} : ${releve.data.fiches} fiches liées, ${releve.data.fichesModifiees} à reprendre de RDV Service Public`,
  )

  return { simuler, ...releve.data }
}
