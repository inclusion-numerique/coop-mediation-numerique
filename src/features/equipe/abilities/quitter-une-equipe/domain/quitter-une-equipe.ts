import { type Result, success } from '@/libraries/result'
import {
  archiver,
  type CoordinateurId,
  type MediateurId,
  type UtilisateurId,
} from '../../../domain'
import type { Depart, DepartEnregistre } from './depart'
import type { EchecDeQuitterUneEquipe } from './errors'
import type { QuitterUneEquipePorts } from './ports'
import { prevenanceDuDepart } from './prevenance-du-depart'

export const quitterUneEquipe =
  ({
    lireLesAdhesionsDeLaPaire,
    enregistrerLeDepart,
    garderLesTagsDeLEquipe,
    lireLeCoordinateur,
    lireLePartant,
    prevenirDuDepart,
  }: QuitterUneEquipePorts) =>
  async ({
    mediateurId,
    coordinateurId,
    auteurId,
    maintenant,
  }: {
    readonly mediateurId: MediateurId
    readonly coordinateurId: CoordinateurId
    readonly auteurId: UtilisateurId
    readonly maintenant: Date
  }): Promise<Result<DepartEnregistre, EchecDeQuitterUneEquipe>> => {
    const archivage = archiver(
      await lireLesAdhesionsDeLaPaire({ mediateurId, coordinateurId }),
      maintenant,
    )
    if (!archivage.success) {
      return archivage
    }

    const depart: Depart = { adhesion: archivage.data, auteurId }

    await enregistrerLeDepart(depart)
    await garderLesTagsDeLEquipe({ mediateurId, coordinateurId })

    const prevenance = prevenanceDuDepart({
      adhesion: depart.adhesion,
      coordinateur: await lireLeCoordinateur(coordinateurId),
      partant: await lireLePartant(mediateurId),
    })
    if (prevenance !== null) {
      await prevenirDuDepart(prevenance)
    }

    return success({ ...depart, prevenance })
  }
