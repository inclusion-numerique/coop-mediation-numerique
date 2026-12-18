'use client'

import { Cell, Pie, PieChart, Tooltip, type TooltipProps } from 'recharts'
import { numberToPercentage, numberToString } from '@/libraries/nombre'

const DEMI_CERCLE_EN_DEGRES = 180
const CERCLE_COMPLET_EN_DEGRES = 360

type PieData = { label: string; count: number; proportion: number }

const CustomTooltip = ({
  active,
  payload,
}: TooltipProps<number, string> & {
  payload?: { payload: PieData }[]
}) => {
  const point = payload?.[0]?.payload
  return (
    active &&
    point !== undefined && (
      <div
        className="fr-p-2v fr-border-radius--8 fr-tile--shadow fr-whitespace-nowrap fr-text--sm"
        style={{ backgroundColor: 'rgba(30, 27, 57, 0.95)', color: 'white' }}
      >
        <p className="fr-text--sm fr-text--bold fr-mb-0">{point.label}</p>
        <p className="fr-text--sm fr-mb-0">
          <span className="fr-text--xs">Accompagnements&nbsp;:</span>{' '}
          <span className="fr-text--bold">{numberToString(point.count)}</span>
          &emsp;
          {numberToPercentage(point.proportion)}
        </p>
      </div>
    )
  )
}

export const AccompagnementPieChart = ({
  data,
  size,
  isAnimationActive = 'auto',
  width = 24,
  colors = [],
  className,
  half = false,
}: {
  data: { label: string; count: number; proportion: number }[]
  size: number
  isAnimationActive?: boolean | 'auto'
  width?: number
  colors?: string[]
  className?: string
  half?: boolean
}) => {
  const isEmpty = data.length === 0 || data.every((item) => item.count === 0)
  const emptyData = [{ label: 'Aucune donnée', count: 1, proportion: 100 }]

  return (
    <div
      aria-hidden
      className={className}
      style={{
        flexShrink: 0,
        width: size,
        height: half ? size / 2 + 10 : size,
      }}
    >
      <PieChart
        accessibilityLayer={false}
        className="graphique__anneau"
        responsive
      >
        <Pie
          rootTabIndex={-1}
          zIndex={0}
          strokeWidth={0}
          dataKey="count"
          nameKey="label"
          isAnimationActive={isAnimationActive}
          data={isEmpty ? emptyData : data}
          cx="50%"
          cy={half ? '100%' : '50%'}
          innerRadius={size / 2 - width}
          outerRadius={size / 2}
          startAngle={half ? DEMI_CERCLE_EN_DEGRES : 0}
          endAngle={half ? 0 : CERCLE_COMPLET_EN_DEGRES}
        >
          {isEmpty ? (
            <Cell fill="var(--blue-france-975-75)" />
          ) : (
            data.map((item, index) => {
              const fill = colors[index % colors.length]
              return (
                <Cell
                  key={item.label}
                  {...(fill === undefined ? {} : { fill })}
                />
              )
            })
          )}
        </Pie>
        {!isEmpty && <Tooltip content={<CustomTooltip />} />}
      </PieChart>
    </div>
  )
}
