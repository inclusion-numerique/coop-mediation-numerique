'use client'

import { useState } from 'react'
import {
  ListeDOnglets,
  type Onglet,
  Onglets,
  PanneauDOnglet,
} from '@/libraries/ui/primitives'
import {
  type ChartSerie,
  type DonneesDuMois,
  GraphiqueDuMois,
} from './GraphiqueDuMois'

type Cumul = 'mois' | 'cumul'

const ONGLETS: readonly Onglet<Cumul>[] = [
  { valeur: 'mois', libelle: 'Par mois' },
  { valeur: 'cumul', libelle: 'En cumulé' },
]

const SUFFIXES: Record<Cumul, string> = {
  mois: 'par mois',
  cumul: 'en cumulé',
}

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

  const ChartTitle = nextTitleMap.get(nextForTitleAs) ?? 'div'

  const graphique = (valeur: Cumul) => (
    <GraphiqueDuMois
      cumule={valeur === 'cumul'}
      titre={`${title}, ${SUFFIXES[valeur]}`}
      titreAs={nextTitleMap.get(ChartTitle)}
      series={series}
      counts={counts}
      runningTotal={runningTotal}
      chartColors={chartColors}
    />
  )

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
