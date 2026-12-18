import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { hrefDuBeneficiaire } from '@/features/beneficiaire/ui/presenters/liens.presenter'
import { telephoneDisplayString } from '@/libraries/telephone'
import type { FusionItemToKeep } from '../hooks/use-selection-des-doublons'

type BeneficiaireColumnProps = {
  disabled?: boolean
  columnId: string
  duplicateId: string
  isActive: boolean
  onSelect: (id: string, keep: FusionItemToKeep) => void
  side: FusionItemToKeep
  id: string
  nom: string
  prenom: string
  telephone: string | null
  email: string | null
  className?: string
}

export const ColonneDuBeneficiaire = ({
  columnId,
  duplicateId,
  isActive,
  onSelect,
  side,
  id,
  nom,
  prenom,
  telephone,
  email,
  className,
  disabled,
}: BeneficiaireColumnProps) => (
  <div
    className={classNames(
      'fr-border-left fr-px-4v fr-py-3v fr-flex fr-flex-wrap fr-align-items-center fr-justify-content-space-between fr-flex-gap-4v fr-flex-grow-1 fr-flex-basis-0 fr-min-width-0',
      className,
    )}
  >
    <div
      className="fr-radio-group fr-radio-group--vertical-center fr-justify-content-center fr-radio-group--sm fr-mb-0 fr-flex fr-align-items-center fr-flex-grow-1 fr-min-width-0"
      style={{ flexBasis: '9rem' }}
    >
      <input
        type="radio"
        id={columnId}
        name={`keep-${duplicateId}`}
        value={side}
        checked={isActive}
        onChange={() => onSelect(duplicateId, side)}
        disabled={disabled}
      />
      <label
        htmlFor={columnId}
        className="fr-min-width-0"
        style={{ width: '100%' }}
      >
        <span className="fr-display-block fr-pl-2v">
          <span
            className={classNames(
              'fr-display-block fr-text--bold fr-mb-0 fr-text--break-all',
              isActive && 'fr-text-title--grey-700',
            )}
          >
            {formatDisplayName(nom, prenom)}
          </span>
          <span className="fr-display-block fr-text--sm fr-mb-0 fr-text--break-all">
            {formatDisplayPhone(telephone)}
          </span>
          <span className="fr-display-block fr-text--sm fr-mb-0 fr-text--break-all">
            {email || '/'}
          </span>
        </span>
      </label>
    </div>
    <Button
      priority="tertiary no outline"
      size="small"
      linkProps={{ href: hrefDuBeneficiaire(id), target: '_blank' }}
    >
      Voir
      <span className="fr-sr-only">
        {' '}
        la fiche de {formatDisplayName(nom, prenom)}
      </span>
    </Button>
  </div>
)

const formatDisplayName = (
  nom?: string | null,
  prenom?: string | null,
): string => {
  if (!(nom || prenom)) {
    return 'Nom non renseigné'
  }

  if (!nom) {
    return prenom ?? 'Nom non renseigné'
  }

  if (!prenom) {
    return nom
  }

  return `${prenom} ${nom}`
}

const formatDisplayPhone = (telephone?: string | null): string =>
  telephone && telephone.trim().length > 0
    ? telephoneDisplayString(telephone)
    : '/'
