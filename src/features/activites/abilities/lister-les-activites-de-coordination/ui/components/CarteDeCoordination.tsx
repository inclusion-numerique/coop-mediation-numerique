'use client'

import type { MouseEventHandler } from 'react'
import ListCard from '@/features/activites/ui/components/carte/ListCard'
import { intituleDuDetail } from '@/features/activites/ui/presenters/detail-de-l-activite.presenter'
import { CalendarIcon, EcosystemIcon } from '@/libraries/pictograms/digital'
import { HumanCooperationIcon } from '@/libraries/pictograms/environment'
import { DetailDeCoordinationDynamicModal } from '../modales/detail-de-coordination.modale'
import type { CarteDeCoordination as Carte } from '../presenters/liste-des-coordinations.presenter'

const PICTOGRAMMES = {
  Animation: EcosystemIcon,
  Evenement: CalendarIcon,
  Partenariat: HumanCooperationIcon,
}

const OuvrirLeDetail = ({ carte }: { carte: Carte }) => {
  const ouvrir = DetailDeCoordinationDynamicModal.useOpen()
  const onClick: MouseEventHandler = (event) => {
    ouvrir(carte.detail)
    event.preventDefault()
    event.stopPropagation()
  }
  const intitule = intituleDuDetail(carte.detail)
  return (
    <button
      type="button"
      title={intitule}
      aria-label={intitule}
      onClick={onClick}
    />
  )
}

export const CarteDeCoordination = ({ carte }: { carte: Carte }) => (
  <ListCard
    enlargeButton
    contentTop={[carte.titre, ...carte.infos].join(' · ')}
    contentBottom={carte.objets.join(' · ')}
    pictogram={PICTOGRAMMES[carte.type]}
    actions={
      <>
        <span className="fr-text--xs fr-mb-0">
          Enregistré le {carte.enregistreeLe}
        </span>
        <OuvrirLeDetail carte={carte} />
      </>
    }
  />
)
