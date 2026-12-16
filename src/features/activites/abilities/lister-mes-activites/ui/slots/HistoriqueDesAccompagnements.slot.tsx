import type { ReactNode } from 'react'
import { DetailDeLActiviteModale } from '../../../../ui/components/DetailDeLActiviteModale'
import { PaginationDesActivites } from '../../../../ui/components/PaginationDesActivites'
import type { RenseignerLeStatut } from '../components/CarteDeRendezVous'
import { CartesParJour } from '../components/CartesParJour'
import type { JourDeLaListe } from '../presenters/mes-activites.presenter'

export const HistoriqueDesAccompagnements = ({
  jours,
  total,
  lignesParPage,
  adresse,
  parametres,
  saisieDuStatutDesRendezVous,
  renseignerLeStatut,
}: {
  jours: readonly JourDeLaListe[]
  total: number
  lignesParPage: number
  adresse: string
  parametres: Record<string, string>
  saisieDuStatutDesRendezVous: ReactNode
  renseignerLeStatut: RenseignerLeStatut
}) => (
  <>
    <h2 className="fr-sr-only">Historique des accompagnements</h2>
    <CartesParJour jours={jours} renseignerLeStatut={renseignerLeStatut} />
    <PaginationDesActivites
      className="fr-mt-12v"
      adresse={adresse}
      parametres={parametres}
      total={total}
      lignesParPage={lignesParPage}
    />
    <DetailDeLActiviteModale />
    {saisieDuStatutDesRendezVous}
  </>
)
