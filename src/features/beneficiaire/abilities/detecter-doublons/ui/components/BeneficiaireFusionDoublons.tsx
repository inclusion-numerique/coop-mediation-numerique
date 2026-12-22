'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import type { DetecterDoublons } from '@/features/beneficiaire/abilities/detecter-doublons/domain/ports'
import { numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { useFusionDesDoublons } from '../hooks/use-fusion-des-doublons'
import { useSelectionDesDoublons } from '../hooks/use-selection-des-doublons'
import { DoublonAFusionner } from './DoublonAFusionner'

type BeneficiairesDoublonsPageData = Awaited<ReturnType<DetecterDoublons>>

const BeneficiaireFusionDoublons = ({
  data: { count: totalCount, duplicates },
}: {
  data: BeneficiairesDoublonsPageData
}) => {
  const {
    fusionItems,
    selectedCount,
    allItemsAreSelected,
    onSelectAll,
    onSelectItem,
    onKeepItem,
  } = useSelectionDesDoublons(duplicates, totalCount)
  const { pending, executeFusion } = useFusionDesDoublons(
    duplicates,
    fusionItems,
  )

  return (
    <>
      <div className="fr-p-6v fr-my-6v fr-border fr-border-radius--8 fr-flex fr-flex-wrap fr-flex-gap-2v fr-align-items-center fr-justify-content-space-between">
        <div className="fr-checkbox-group fr-checkbox-group--sm fr-mb-0 fr-py-2v">
          <input
            type="checkbox"
            id="select-all-duplicates"
            checked={allItemsAreSelected}
            onChange={onSelectAll}
          />
          <label
            className="fr-text--sm fr-mb-0"
            htmlFor="select-all-duplicates"
          >
            Tout sélectionner ({numberToString(totalCount)})
          </label>
        </div>

        {selectedCount !== 0 ? (
          <Button
            type="button"
            onClick={executeFusion}
            disabled={pending}
            {...buttonLoadingClassname(pending)}
          >
            Fusionner {numberToString(selectedCount)}{' '}
            {pluriel(selectedCount, 'doublon', 'doublons')}
          </Button>
        ) : (
          <Button type="button" disabled>
            Fusionner
          </Button>
        )}
      </div>
      {duplicates.map((duplicate, rang) => (
        <DoublonAFusionner
          key={duplicate.id}
          duplicate={duplicate}
          rang={rang}
          fusionItem={fusionItems.get(duplicate.id)}
          onSelectItem={onSelectItem}
          onKeepItem={onKeepItem}
        />
      ))}
    </>
  )
}

export default BeneficiaireFusionDoublons
