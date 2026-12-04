import { type Result, success } from '@/libraries/result'
import { contratALaDate } from '../../../domain/situation/contrat-a-la-date'
import {
  type SituationALaDate,
  situationALaDate,
} from '../../../domain/situation/situation-a-la-date'
import type { UtilisateurId } from '../../../domain/utilisateur-id'
import type { ConsulterLaSituationAUneDatePorts } from './ports'

const sansEmploiConnu: SituationALaDate = {
  conseillerNumerique: false,
  employeuse: null,
}

export const consulterLaSituationAUneDate =
  ({ lireLEmploiActuel }: ConsulterLaSituationAUneDatePorts) =>
  async ({
    utilisateurId,
    date,
  }: {
    readonly utilisateurId: UtilisateurId
    readonly date: Date
  }): Promise<Result<SituationALaDate, never>> => {
    const emploi = await lireLEmploiActuel(utilisateurId)

    return success(
      emploi === null
        ? sansEmploiConnu
        : situationALaDate(
            contratALaDate(emploi.contrats, date),
            emploi.affectationActuelle?.employeuse ?? null,
          ),
    )
  }
