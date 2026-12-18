'use client'

import { ElementDuMenu } from '../../../../ui/components/ElementDuMenu'
import type { TagAffiche } from '../../../../ui/presenters/tag-affiche.presenter'
import { ModificationDUnTag } from '../modales/modification-d-un-tag.modale'

export const BoutonModifier = ({ tag }: { tag: TagAffiche }) => {
  const ouvrir = ModificationDUnTag.useOpen()

  return (
    <ElementDuMenu
      icone="fr-icon-edit-line"
      libelle="Modifier"
      onClick={() => ouvrir(tag)}
    />
  )
}
