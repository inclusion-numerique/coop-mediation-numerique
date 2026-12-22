'use client'

import classNames from 'classnames'
import type { CSSProperties } from 'react'
import { numberToPercentage, numberToString } from '@/libraries/nombre'
import type { QuantifiedShare } from '@/libraries/proportions/quantified-share'
import { POURCENTAGE_DE_L_ENSEMBLE } from '../pourcentage'
import ProgressBar from './ProgressBar'

export const ProgressItemList = ({
  items,
  maxProportion,
  colors,
  color,
  classes,
  style,
}: {
  items: QuantifiedShare[]
  maxProportion: number
  color?: string | undefined // Can be used with a single color
  colors?: string[] | undefined // Or an array of colors for each item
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
}) => (
  <ul className="fr-raw-list fr-width-full fr-mb-0 proportions proportions--barres">
    {items.map(({ label, count, proportion }, index) => {
      const couleur = color || colors?.[index % colors.length]
      const computedColors = couleur === undefined ? [] : [couleur]

      return (
        <li key={label} className="proportions__ligne">
          <span
            className={classNames(
              'fr-text--sm',
              'proportions__libelle',
              classes?.label,
            )}
            style={style?.label}
          >
            {label}
            <span className="fr-sr-only">&nbsp;:</span>
          </span>
          <span
            className={classNames(
              'fr-text--sm fr-text--right fr-text--bold fr-whitespace-nowrap',
              'proportions__nombre',
              classes?.count,
            )}
            style={style?.count}
          >
            {numberToString(count)}
          </span>
          <span
            className={classNames(
              'fr-text--sm fr-text--right fr-text--medium fr-text-mention--grey fr-whitespace-nowrap',
              'proportions__proportion',
              classes?.proportion,
            )}
            style={style?.proportion}
          >
            <span className="fr-sr-only">soit </span>
            {numberToPercentage(proportion)}
          </span>
          <ProgressBar
            className={classNames('proportions__barre', classes?.progressBar)}
            style={style?.progressBar}
            progress={[
              {
                label,
                percentage:
                  maxProportion === 0
                    ? 0
                    : (POURCENTAGE_DE_L_ENSEMBLE * proportion) / maxProportion,
              },
            ]}
            colors={computedColors}
          />
        </li>
      )
    })}
  </ul>
)
