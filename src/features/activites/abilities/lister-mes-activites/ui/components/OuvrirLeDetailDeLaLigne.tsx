'use client'

import type { MouseEventHandler } from 'react'
import { DetailDeLActiviteDynamicModal } from '../../../../ui/modales/detail-de-l-activite.modale'
import { intituleDuDetail } from '../../../../ui/presenters/detail-de-l-activite.presenter'
import type { LigneDuTableau } from '../presenters/mes-activites.presenter'

export const OuvrirLeDetailDeLaLigne = ({ row }: { row: LigneDuTableau }) => {
  const ouvrir = DetailDeLActiviteDynamicModal.useOpen()
  const onClick: MouseEventHandler = (event) => {
    ouvrir(row.detail)
    event.preventDefault()
    event.stopPropagation()
  }
  const intitule = intituleDuDetail(row.detail)
  return (
    <button
      type="button"
      className="fr-p-0"
      title={intitule}
      aria-label={intitule}
      onClick={onClick}
    />
  )
}
