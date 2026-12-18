'use client'

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { DonneesDuGraphique } from '@/libraries/data-table/table'
import { numberToString } from '@/libraries/nombre'
import { lignesDuTableau } from '../presenters/lignes-du-tableau.presenter'
import CustomTooltip from './CustomTooltip'

type LegendeDesStatistiques<T extends object = object> = {
  label: string
  value?: string
  key: keyof T
}

export type ChartSerie = {
  label: string
  description?: string
  value: number
  percentage: number
  key: string
}

export type DonneesDuMois =
  | {
      mois: string
    }
  | { [key: string]: number }

const valeurDe = (ligne: object, cle: PropertyKey): unknown =>
  Object.entries(ligne).find(([nom]) => nom === String(cle))?.[1]

const GRADUATION = { fontSize: '0.625rem', fill: 'var(--text-mention-grey)' }

const LISERE = 'var(--background-default-grey)'

const remplissage = (couleur: { fill: string } | undefined) =>
  couleur === undefined ? {} : { fill: couleur.fill }

const StatisticsTooltip = <T extends object>({
  tooltipLabelDataKey,
  legends = [],
}: {
  tooltipLabelDataKey?: keyof T
  legends?: LegendeDesStatistiques<T>[]
}) => (
  <Tooltip
    wrapperClassName="fr-text--sm fr-text-default--grey "
    isAnimationActive={false}
    content={CustomTooltip}
    cursor={{ fill: 'var(--background-alt-blue-france)' }}
    labelFormatter={(label, payload) => {
      const labelAsString = `${label}`
      if (!tooltipLabelDataKey) {
        return labelAsString
      }

      const ligne: unknown = payload[0]?.payload
      if (typeof ligne !== 'object' || ligne === null) {
        return labelAsString
      }

      return `${valeurDe(ligne, tooltipLabelDataKey)}` || null
    }}
    formatter={(_value, name) =>
      legends.find((legend) => legend.key === name)?.label
    }
  />
)

type Trace = {
  donnees: DonneesDuMois[] | undefined
  dataKeys: string[]
  chartColors: { fill: string }[]
  legends: LegendeDesStatistiques<Record<string, unknown>>[]
}

const graphiqueCumule = ({
  donnees,
  dataKeys,
  chartColors,
  legends,
}: Trace) => (
  <AreaChart
    accessibilityLayer={false}
    className="graphique"
    responsive
    {...(donnees === undefined ? {} : { data: donnees })}
  >
    <CartesianGrid strokeDasharray="3 3" vertical={false} />
    {StatisticsTooltip({ tooltipLabelDataKey: 'mois', legends })}
    <XAxis
      dataKey="mois"
      interval="equidistantPreserveEnd"
      minTickGap={4}
      tick={GRADUATION}
    />
    <YAxis
      width="auto"
      tick={GRADUATION}
      tickFormatter={numberToString}
      allowDecimals={false}
    />
    {dataKeys.map((dataKey, index) => (
      <Area
        key={dataKey.toString()}
        stackId="stack-0"
        stroke={LISERE}
        fillOpacity={1}
        dataKey={dataKey.toString()}
        {...remplissage(chartColors[index])}
      />
    ))}
  </AreaChart>
)

const graphiqueMensuel = ({
  donnees,
  dataKeys,
  chartColors,
  legends,
}: Trace) => (
  <BarChart
    accessibilityLayer={false}
    className="graphique"
    responsive
    {...(donnees === undefined ? {} : { data: donnees })}
  >
    <CartesianGrid strokeDasharray="3 3" vertical={false} />
    {StatisticsTooltip({ tooltipLabelDataKey: 'mois', legends })}
    <XAxis
      dataKey="mois"
      interval="equidistantPreserveEnd"
      minTickGap={4}
      tick={GRADUATION}
    />
    <YAxis
      width="auto"
      tick={GRADUATION}
      tickFormatter={numberToString}
      allowDecimals={false}
    />
    {dataKeys.map((dataKey, index) => (
      <Bar
        key={dataKey.toString()}
        stackId="stack-0"
        barSize={35}
        stroke={LISERE}
        dataKey={dataKey.toString()}
        {...remplissage(chartColors[index])}
      />
    ))}
  </BarChart>
)

export const GraphiqueDuMois = ({
  cumule,
  titre,
  titreAs,
  series,
  counts,
  runningTotal,
  chartColors,
}: {
  cumule: boolean
  titre: string
  titreAs: 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | undefined
  series: ChartSerie[]
  counts: DonneesDuMois[]
  runningTotal: DonneesDuMois[] | undefined
  chartColors: { fill: string }[]
}) => {
  const dataKeys = series.map(({ key }) => key)
  const legends = series.map(({ label, key }) => ({ label, key }))
  const trace = cumule ? graphiqueCumule : graphiqueMensuel

  return (
    <>
      <div
        role="img"
        aria-label={`${titre}, données dans le tableau qui suit`}
        style={{ height: 240 }}
      >
        {trace({
          donnees: cumule ? runningTotal : counts,
          dataKeys,
          chartColors,
          legends,
        })}
      </div>
      <DonneesDuGraphique
        titre={titre}
        titreAs={titreAs}
        periode="Mois"
        series={series.map(({ label }) => label)}
        lignes={lignesDuTableau(
          cumule ? (runningTotal ?? []) : counts,
          dataKeys,
        )}
      />
    </>
  )
}
