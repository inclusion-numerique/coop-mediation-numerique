import classNames from 'classnames'
import type { BeneficiaireDoublon } from '@/features/beneficiaire/abilities/detecter-doublons/domain/beneficiaire-doublon'
import type { FusionItemToKeep } from '../hooks/use-selection-des-doublons'
import { ColonneDuBeneficiaire } from './ColonneDuBeneficiaire'

export const DoublonAFusionner = ({
  duplicate,
  rang,
  fusionItem,
  onSelectItem,
  onKeepItem,
}: {
  duplicate: BeneficiaireDoublon
  rang: number
  fusionItem: { selected: boolean; keep: FusionItemToKeep } | undefined
  onSelectItem: (id: string) => void
  onKeepItem: (id: string, keep: FusionItemToKeep) => void
}) => {
  if (!fusionItem) {
    return null
  }

  const { selected, keep } = fusionItem
  const checkboxId = `select-duplicate-${duplicate.id}`
  const keepAId = `keep-a-${duplicate.id}`
  const keepBId = `keep-b-${duplicate.id}`

  return (
    <article
      key={duplicate.id}
      className={classNames(
        'fr-border fr-border-radius--8 fr-mt-4v fr-flex fr-align-items-stretch',
        selected && 'fr-border--blue-france',
      )}
    >
      <div className="fr-px-3v fr-pr-md-6v fr-pl-md-8v fr-flex fr-align-items-center fr-justify-content-center fr-flex-shrink-0">
        <div className="fr-checkbox-group fr-checkbox-group--sm fr-mb-0">
          <input
            type="checkbox"
            id={checkboxId}
            checked={selected}
            onChange={() => onSelectItem(duplicate.id)}
          />
          <label
            className="fr-label"
            htmlFor={checkboxId}
            style={{ minHeight: '1.25rem' }}
          >
            <span className="fr-sr-only">Sélectionner ce doublon</span>
          </label>
        </div>
      </div>
      <fieldset className="fr-fieldset--neutre fr-flex fr-direction-column fr-direction-md-row fr-flex-grow-1">
        <legend className="fr-sr-only">
          Fiche à conserver, doublon {rang + 1}
        </legend>
        <ColonneDuBeneficiaire
          disabled={!selected}
          columnId={keepAId}
          duplicateId={duplicate.id}
          isActive={keep === 'a'}
          onSelect={onKeepItem}
          side="a"
          {...duplicate.a}
        />
        <ColonneDuBeneficiaire
          disabled={!selected}
          columnId={keepBId}
          duplicateId={duplicate.id}
          isActive={keep === 'b'}
          onSelect={onKeepItem}
          side="b"
          {...duplicate.b}
        />
      </fieldset>
    </article>
  )
}
