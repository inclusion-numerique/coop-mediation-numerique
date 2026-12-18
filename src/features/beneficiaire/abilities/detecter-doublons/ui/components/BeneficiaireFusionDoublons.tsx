'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import classNames from 'classnames'
import { useRouter } from 'next/navigation'
import { useMemo, useState } from 'react'
import type { BeneficiaireDoublon } from '@/features/beneficiaire/abilities/detecter-doublons/domain/beneficiaire-doublon'
import type { DetecterDoublons } from '@/features/beneficiaire/abilities/detecter-doublons/domain/ports'
import { hrefDuBeneficiaire } from '@/features/beneficiaire/ui/presenters/liens.presenter'
import {
  type MesureDesBeneficiaires,
  mesureDeLaFusion,
} from '@/features/beneficiaire/ui/presenters/mesures-des-beneficiaires.presenter'
import { inject } from '@/libraries/nextjs/injection'
import { type Mesurer, mesurer } from '@/libraries/nextjs/mesure'
import { numberToString } from '@/libraries/nombre'
import { pluriel } from '@/libraries/pluriel'
import { telephoneDisplayString } from '@/libraries/telephone'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { FUSIONNER_DES_BENEFICIAIRES_KEY } from '../../action/fusionner-des-beneficiaires.key'
import { FUSIONNER_BENEFICIAIRES_ECHECS } from '../labels/fusionner-beneficiaires-echecs.labels'

type BeneficiairesDoublonsPageData = Awaited<ReturnType<DetecterDoublons>>

type FusionItemToKeep = 'a' | 'b'

type FusionItemState = {
  selected: boolean
  keep: FusionItemToKeep
}

type FusionItemsState = Map<string, FusionItemState>

const mesurerLesBeneficiaires: Mesurer<MesureDesBeneficiaires> = mesurer

const fusionDataFromFusionItems = ({
  duplicates,
  fusionItems,
}: {
  duplicates: BeneficiaireDoublon[]
  fusionItems: FusionItemsState
}): { sourceId: string; destinationId: string }[] =>
  [...fusionItems.entries()]
    .filter(([_, { selected }]) => selected)
    .map(([id, { keep }]) => ({
      id,
      keep,
      duplicate: duplicates.find((duplicate) => duplicate.id === id),
    }))
    .filter(
      (
        element,
      ): element is {
        id: string
        keep: FusionItemToKeep
        duplicate: BeneficiaireDoublon
      } => element.duplicate !== undefined,
    )
    .map(({ duplicate, keep }) => {
      if (keep === 'a') {
        return {
          destinationId: duplicate.a.id,
          sourceId: duplicate.b.id,
        }
      }

      return {
        destinationId: duplicate.b.id,
        sourceId: duplicate.a.id,
      }
    })

const BeneficiaireFusionDoublons = ({
  data: { count: totalCount, duplicates },
}: {
  data: BeneficiairesDoublonsPageData
}) => {
  const [pending, setPending] = useState(false)
  const router = useRouter()

  const [fusionItems, setFusionItems] = useState<FusionItemsState>(
    new Map(
      duplicates.map((duplicate) => [
        duplicate.id,
        { selected: false, keep: 'a' },
      ]),
    ),
  )

  const selectedItems = useMemo(
    () => [...fusionItems.values()].filter(({ selected }) => selected),
    [fusionItems],
  )

  const selectedCount = selectedItems.length

  const allItemsAreSelected = selectedCount === totalCount

  const setAllItemsSelected = (selected: boolean) => {
    setFusionItems(
      new Map(
        [...fusionItems.entries()].map(([id, { keep }]) => [
          id,
          { selected, keep },
        ]),
      ),
    )
  }

  const onSelectAll = () => {
    setAllItemsSelected(!allItemsAreSelected)
  }

  const onSelectItem = (id: string) => {
    const newFusionItems = new Map(fusionItems)
    const existingItem = newFusionItems.get(id)

    if (!existingItem) {
      return
    }

    existingItem.selected = !existingItem.selected
    setFusionItems(newFusionItems)
  }

  const onKeepItem = (id: string, keep: FusionItemToKeep) => {
    const newFusionItems = new Map(fusionItems)
    const existingItem = newFusionItems.get(id)

    if (!existingItem || existingItem.keep === keep) {
      return
    }

    existingItem.keep = keep
    setFusionItems(newFusionItems)
  }

  const executeFusion = async () => {
    const fusionData = fusionDataFromFusionItems({
      duplicates,
      fusionItems,
    })

    setPending(true)
    const result = await inject(FUSIONNER_DES_BENEFICIAIRES_KEY)({
      fusions: fusionData,
    })

    if (!result.success) {
      setPending(false)
      createToast({
        priority: 'error',
        message: FUSIONNER_BENEFICIAIRES_ECHECS[result.error.code],
      })
      return
    }

    mesurerLesBeneficiaires(mesureDeLaFusion(fusionData.length))
    createToast({
      priority: 'success',
      message: `${fusionData.length} ${pluriel(fusionData.length, 'doublon fusionné', 'doublons fusionnés')}`,
    })

    router.push(`/coop/mes-beneficiaires`)
  }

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
      {duplicates.map((duplicate, rang) => {
        const fusionItem = fusionItems.get(duplicate.id)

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
              <BeneficiaireRadioColumn
                disabled={!selected}
                columnId={keepAId}
                duplicateId={duplicate.id}
                isActive={keep === 'a'}
                onSelect={onKeepItem}
                side="a"
                {...duplicate.a}
              />
              <BeneficiaireRadioColumn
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
      })}
    </>
  )
}

export default BeneficiaireFusionDoublons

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

const BeneficiaireRadioColumn = ({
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
