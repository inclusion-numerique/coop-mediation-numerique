'use client'

import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  Tooltip,
  type TooltipContentProps,
  XAxis,
  YAxis,
} from 'recharts'
import { pointsDuGraphique } from '../presenters/points-du-graphique.presenter'

const GRADUATION = { fontSize: '0.75rem', fill: 'var(--text-mention-grey)' }

const CustomTooltip = ({ active, payload, label }: TooltipContentProps) =>
  active &&
  payload &&
  payload.length > 0 && (
    <div
      className="fr-p-2v fr-border-radius--8 fr-tile--shadow fr-whitespace-nowrap fr-text--sm"
      style={{ backgroundColor: 'rgba(30, 27, 57, 0.95)', color: 'white' }}
    >
      <p className="fr-text--sm fr-text--bold fr-mb-0">{label}</p>
      <p className="fr-text--sm fr-mb-0">
        <span className="fr-text--xs">Accompagnements&nbsp;:</span>{' '}
        <span className="fr-text--bold">
          {payload[0]?.value?.toLocaleString('fr-FR')}
        </span>
      </p>
    </div>
  )

export const AccompagnementBarChart = ({
  data,
  libelle,
  height = '100%',
  isAnimationActive = 'auto',
}: {
  data: { label: string; count: number }[]
  libelle: string
  height?: number | `${number}%`
  isAnimationActive?: boolean | 'auto'
}) => {
  const isEmpty = data.length === 0 || data.every((item) => item.count === 0)
  const emptyData = data.map((item) => ({ ...item, count: 1 }))
  const displayData = isEmpty ? emptyData : pointsDuGraphique(data)

  return (
    <div role="img" aria-label={libelle} style={{ height }}>
      <BarChart
        accessibilityLayer={false}
        className="graphique"
        responsive
        data={displayData}
        margin={{ top: 15, right: 10, left: 0, bottom: 0 }}
        barSize={displayData.length > 18 ? 16 : 20}
      >
        <CartesianGrid
          horizontal
          vertical={false}
          strokeDasharray="3 3"
          stroke="#ddd"
        />
        <XAxis
          tick={GRADUATION}
          dataKey="label"
          scale="point"
          padding={{ left: 14, right: 14 }}
          tickLine={false}
          axisLine={false}
          interval="equidistantPreserveEnd"
          minTickGap={3}
        />
        <YAxis
          width="auto"
          tickCount={5}
          tickLine={false}
          axisLine={false}
          allowDecimals={false}
          {...(isEmpty ? { domain: [0, 1] } : {})}
          tick={GRADUATION}
          tickFormatter={(value) =>
            isEmpty
              ? ''
              : value >= 1000
                ? `${(value / 1000).toFixed(1)}k`
                : value.toString()
          }
        />
        {!isEmpty && <Tooltip content={CustomTooltip} />}
        <Bar
          dataKey="count"
          isAnimationActive={isAnimationActive}
          fill={isEmpty ? 'var(--blue-france-975-75)' : '#6a6af4'}
          radius={[4, 4, 0, 0]}
        >
          {!isEmpty && (
            <LabelList
              dataKey="count"
              position="top"
              style={{
                fontSize: displayData.length > 12 ? 10 : 12,
                fontWeight: 'bold',
                fill: 'var(--text-default-grey)',
              }}
              formatter={(label) => {
                const count = typeof label === 'number' ? label : Number(label)
                if (!count) {
                  return ''
                }
                if (count >= 1000) {
                  return `${(count / 1000).toFixed(1)}k`
                }
                return count.toString()
              }}
            />
          )}
        </Bar>
      </BarChart>
    </div>
  )
}
