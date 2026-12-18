'use client'

import { useState } from 'react'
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
import {
  ListeDOnglets,
  type Onglet,
  Onglets,
  PanneauDOnglet,
} from '@/libraries/ui/primitives'
import { lignesDuTableau } from '../presenters/lignes-du-tableau.presenter'
import CustomTooltip from './CustomTooltip'

export type LegendeDesStatistiques<T extends object = object> = {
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

type Cumul = 'mois' | 'cumul'

const ONGLETS: readonly Onglet<Cumul>[] = [
  { valeur: 'mois', libelle: 'Par mois' },
  { valeur: 'cumul', libelle: 'En cumulé' },
]

const SUFFIXES: Record<Cumul, string> = {
  mois: 'par mois',
  cumul: 'en cumulé',
}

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

type NiveauDeTitre = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'div'

const nextTitleMap = new Map<NiveauDeTitre, 'h2' | 'h3' | 'h4' | 'h5' | 'h6'>([
  ['h1', 'h2'],
  ['h2', 'h3'],
  ['h3', 'h4'],
  ['h4', 'h5'],
  ['h5', 'h6'],
])

export const MonthChart = ({
  title,
  nextForTitleAs,
  chartColors,
  series,
  counts,
  runningTotal,
}: {
  title: string
  nextForTitleAs: NiveauDeTitre
  chartColors: { fill: string }[]
  series: ChartSerie[]
  counts: DonneesDuMois[]
  runningTotal?: DonneesDuMois[] | undefined
}) => {
  const [cumul, setCumul] = useState<Cumul>('mois')

  const dataKeys = series.map(({ key }) => key)

  const xAxisDataKey = 'mois'

  const tooltipLabelDataKey = 'mois'

  const ChartTitle = nextTitleMap.get(nextForTitleAs) ?? 'div'

  const legends = series.map(({ label, key }) => ({
    label,
    key,
  }))

  const graphique = (valeur: Cumul) => {
    const titre = `${title}, ${SUFFIXES[valeur]}`

    return (
      <>
        <div
          role="img"
          aria-label={`${titre}, données dans le tableau qui suit`}
          style={{ height: 240 }}
        >
          {valeur === 'cumul' ? (
            <AreaChart
              accessibilityLayer={false}
              className="graphique"
              responsive
              {...(runningTotal === undefined ? {} : { data: runningTotal })}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              {StatisticsTooltip({ tooltipLabelDataKey, legends })}
              <XAxis
                dataKey={xAxisDataKey.toString()}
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
          ) : (
            <BarChart
              accessibilityLayer={false}
              className="graphique"
              responsive
              data={counts}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              {StatisticsTooltip({ tooltipLabelDataKey, legends })}
              <XAxis
                dataKey={xAxisDataKey.toString()}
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
          )}
        </div>
        <DonneesDuGraphique
          titre={titre}
          titreAs={nextTitleMap.get(ChartTitle)}
          periode="Mois"
          series={series.map(({ label }) => label)}
          lignes={lignesDuTableau(
            valeur === 'cumul' ? (runningTotal ?? []) : counts,
            dataKeys,
          )}
        />
      </>
    )
  }

  const titreDuGraphique = (
    <ChartTitle className="fr-h6 fr-col-12 fr-col-lg fr-mb-4v fr-mb-md-0">
      {title}
    </ChartTitle>
  )

  if (runningTotal == null) {
    return (
      <>
        <div className="fr-grid-row fr-mb-8v fr-align-items-center">
          {titreDuGraphique}
        </div>
        {graphique('mois')}
      </>
    )
  }

  return (
    <Onglets valeur={cumul} onglets={ONGLETS} onChange={setCumul}>
      <div className="fr-grid-row fr-mb-8v fr-align-items-center">
        {titreDuGraphique}
        <ListeDOnglets
          libelle={`Affichage des données : ${title}`}
          onglets={ONGLETS}
          petit
        />
      </div>
      {ONGLETS.map(({ valeur }) => (
        <PanneauDOnglet
          key={valeur}
          valeur={valeur}
          libelle={`${title}, ${SUFFIXES[valeur]}`}
        >
          {graphique(valeur)}
        </PanneauDOnglet>
      ))}
    </Onglets>
  )
}
