'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { type CSSProperties, useMemo, useState } from 'react'
import type { QuantifiedShare } from '@/libraries/proportions/quantified-share'
import { ProgressItemList } from './ProgressItemList'

const orderQuantifiedShares = (
  quantifiedShares: QuantifiedShare[],
  order?: 'asc' | 'desc' | undefined,
) => {
  if (!order) {
    return quantifiedShares
  }
  return quantifiedShares.toSorted((a, b) => {
    if (a.count > b.count) {
      return order === 'asc' ? 1 : -1
    }
    if (a.count < b.count) {
      return order === 'asc' ? -1 : 1
    }
    return 0
  })
}

type ProprietesDeLaListe = {
  quantifiedShares: QuantifiedShare[]
  order?: 'asc' | 'desc' | undefined
  colors?: string[] | undefined
  color?: string | undefined
  limit?:
    | {
        showLabel: string
        hideLabel: string
        count: number
      }
    | undefined
  classes?:
    | {
        label?: string | undefined
        count?: string | undefined
        proportion?: string | undefined
        progressBar?: string | undefined
      }
    | undefined
  style?:
    | {
        label?: CSSProperties | undefined
        count?: CSSProperties | undefined
        proportion?: CSSProperties | undefined
        progressBar?: CSSProperties | undefined
      }
    | undefined
}

const proportionMaximale = (quantifiedShares: QuantifiedShare[]) =>
  quantifiedShares.reduce(
    (max, quantifiedShare) => Math.max(quantifiedShare.proportion, max),
    0,
  )

export const QuantifiedShareList = ({
  quantifiedShares,
  limit,
  order,
  colors,
  color,
  classes,
  style,
}: ProprietesDeLaListe) => {
  const listShouldBeTruncacted =
    limit !== undefined &&
    limit.count > 0 &&
    quantifiedShares.length > limit.count

  const [displayFullList, setdisplayFullList] = useState(false)

  const maxProportion = useMemo(
    () => proportionMaximale(quantifiedShares),
    [quantifiedShares],
  )

  const orderedQuantifiedShares = orderQuantifiedShares(quantifiedShares, order)

  const quantifiedSharesToDisplay =
    !listShouldBeTruncacted || displayFullList
      ? orderedQuantifiedShares
      : orderedQuantifiedShares.slice(0, limit.count)

  return (
    <>
      <ProgressItemList
        items={quantifiedSharesToDisplay}
        colors={colors}
        color={color}
        maxProportion={maxProportion}
        classes={classes}
        style={style}
      />
      {listShouldBeTruncacted && (
        <Button
          type="button"
          size="small"
          priority="tertiary no outline"
          className="fr-mt-2w"
          onClick={() => setdisplayFullList(!displayFullList)}
        >
          {displayFullList ? (
            limit.hideLabel
          ) : (
            <>
              {limit.showLabel} · {quantifiedShares.length - limit.count}
            </>
          )}
          <span
            className={
              displayFullList
                ? 'fr-ml-1w ri-arrow-up-s-line'
                : 'fr-ml-1w ri-arrow-down-s-line'
            }
            aria-hidden
          />
        </Button>
      )}
    </>
  )
}
