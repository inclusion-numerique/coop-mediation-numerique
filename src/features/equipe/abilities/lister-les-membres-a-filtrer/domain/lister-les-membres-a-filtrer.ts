import { type Result, success } from '@/libraries/result'
import type { MediateurId } from '../../../domain/identifiants/mediateur-id'
import {
  type EquipeAFiltrer,
  type MembresAFiltrer,
  membresDansLOrdre,
} from './membre-a-filtrer'
import type { ListerLesMembresAFiltrerPorts } from './ports'
import { membresRecherches } from './recherche-de-membres'

export const listerLesMembresAFiltrer =
  ({
    lireLeDemandeur,
    lireLesMembresAFiltrer,
  }: ListerLesMembresAFiltrerPorts) =>
  async ({
    equipe,
    demandeur,
    recherche,
  }: {
    readonly equipe: EquipeAFiltrer | null
    readonly demandeur: MediateurId | null
    readonly recherche: string | null
  }): Promise<Result<MembresAFiltrer, never>> => {
    if (equipe === null) {
      return success({ membres: [], total: 0 })
    }

    const [identiteDuDemandeur, membres] = await Promise.all([
      demandeur === null ? null : lireLeDemandeur(demandeur),
      lireLesMembresAFiltrer(equipe),
    ])

    const dansLOrdre = membresDansLOrdre(identiteDuDemandeur, membres)

    return success(
      recherche === null
        ? { membres: dansLOrdre, total: dansLOrdre.length }
        : membresRecherches(dansLOrdre, recherche),
    )
  }
