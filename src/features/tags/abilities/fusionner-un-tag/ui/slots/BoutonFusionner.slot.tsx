'use client'

import { ElementDuMenu } from '../../../../ui/components/ElementDuMenu'
import type { TagAFusionner } from '../hooks/use-formulaire-de-fusion'
import { FusionDUnTag } from '../modales/fusion-d-un-tag.modale'

export const BoutonFusionner = (source: TagAFusionner) => {
  const ouvrir = FusionDUnTag.useOpen()

  return (
    <ElementDuMenu
      icone="fr-icon-git-merge-fill"
      libelle="Fusionner"
      onClick={() => ouvrir(source)}
    />
  )
}
