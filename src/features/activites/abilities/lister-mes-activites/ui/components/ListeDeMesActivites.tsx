import { type ReactNode, Suspense } from 'react'
import { Spinner } from '@/libraries/ui/components'
import { PaginationDesActivites } from '../../../../ui/components/PaginationDesActivites'
import type { JourDeLaListe } from '../presenters/mes-activites.presenter'
import { AucuneActivite } from './AucuneActivite'
import type { RenseignerLeStatut } from './CarteDeRendezVous'
import { CartesParJour } from './CartesParJour'

export type ContenuDeLaListe = {
  readonly decompte: string
  readonly jours: readonly JourDeLaListe[]
  readonly total: number
  readonly lignesParPage: number
  readonly aucuneActivite: boolean
}

const Contenu = async ({
  contenu,
  basculeDesRendezVous,
  parametres,
  renseignerLeStatut,
}: {
  contenu: Promise<ContenuDeLaListe>
  basculeDesRendezVous: ReactNode
  parametres: Record<string, string>
  renseignerLeStatut: RenseignerLeStatut
}) => {
  const { decompte, jours, total, lignesParPage, aucuneActivite } =
    await contenu

  if (aucuneActivite && basculeDesRendezVous === null) {
    return <AucuneActivite />
  }

  return (
    <>
      <div className="fr-flex fr-flex-wrap fr-flex-gap-4v fr-align-items-center fr-justify-content-space-between fr-width-full fr-my-6v">
        <div role="status">
          <h2 className="fr-text--bold fr-text--lg fr-mb-0">{decompte}</h2>
        </div>
        {basculeDesRendezVous}
      </div>
      {aucuneActivite ? (
        <AucuneActivite />
      ) : (
        <>
          <CartesParJour
            jours={jours}
            renseignerLeStatut={renseignerLeStatut}
          />
          <PaginationDesActivites
            className="fr-mt-12v"
            adresse="/coop/mes-activites"
            parametres={parametres}
            total={total}
            lignesParPage={lignesParPage}
          />
        </>
      )}
    </>
  )
}

export const ListeDeMesActivites = (props: {
  contenu: Promise<ContenuDeLaListe>
  basculeDesRendezVous: ReactNode
  parametres: Record<string, string>
  renseignerLeStatut: RenseignerLeStatut
}) => (
  <Suspense fallback={<Spinner className="fr-mt-6v" />}>
    <Contenu {...props} />
  </Suspense>
)
