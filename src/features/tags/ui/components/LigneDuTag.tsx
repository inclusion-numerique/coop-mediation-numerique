import Badge from '@codegouvfr/react-dsfr/Badge'
import type { ReactNode } from 'react'
import { numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import { idDuNomDuTag } from '../presenters/nom-du-tag.presenter'
import type { TagAffiche } from '../presenters/tag-affiche.presenter'

export const LigneDuTag = ({
  tag,
  accompagnements,
  utilisations,
  small,
  actions,
}: {
  tag: TagAffiche
  accompagnements: number
  utilisations?: number
  small?: boolean
  actions?: ReactNode
}) => (
  <div className="fr-flex fr-flex-wrap fr-flex-nowrap-md fr-justify-content-space-between fr-align-items-center fr-flex-gap-4v">
    <div className="fr-min-width-0">
      <span id={idDuNomDuTag(tag.id)} className="fr-text--bold">
        {tag.nom}
      </span>
      {tag.description != null && (
        <p className="fr-mb-0 fr-text--sm fr-text-mention--grey">
          {tag.description}
        </p>
      )}
      {tag.badge.precision !== null && (
        <p className="fr-mb-0 fr-text--xs fr-text-mention--grey">
          {tag.badge.precision}
        </p>
      )}
    </div>
    <div className="fr-flex fr-flex-wrap fr-flex-nowrap-md fr-align-items-center fr-flex-gap-2v">
      <Badge as="span" noIcon {...(small === undefined ? {} : { small })}>
        <span className="ri-service-line fr-mr-1w" aria-hidden />
        {numberToString(accompagnements)}{' '}
        {pluriel(accompagnements, 'accompagnement', 'accompagnements')}
      </Badge>
      {utilisations !== undefined && (
        <span className="fr-text--sm fr-text-mention--grey fr-mb-0">
          {numberToString(utilisations)}
        </span>
      )}
      <Badge
        as="span"
        noIcon
        {...(small === undefined ? {} : { small })}
        className={`fr-text--nowrap ${tag.badge.classe}`}
      >
        {tag.badge.libelle}
      </Badge>
      {actions}
    </div>
  </div>
)
