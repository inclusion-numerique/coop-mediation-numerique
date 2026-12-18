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

const VALEUR_D_UN_K = 1000
const BARRES_AU_DELA_DESQUELLES_ELLES_S_AMINCISSENT = 18
const LARGEUR_D_UNE_BARRE = 20
const LARGEUR_D_UNE_BARRE_AMINCIE = 16
const ARRONDI_DU_HAUT_D_UNE_BARRE = 4
const BARRES_AU_DELA_DESQUELLES_LES_VALEURS_RAPETISSENT = 12
const TAILLE_DES_VALEURS = 12
const TAILLE_DES_VALEURS_RAPETISSEES = 10

const enMilliers = (nombre: number): string =>
  nombre >= VALEUR_D_UN_K
    ? `${(nombre / VALEUR_D_UN_K).toFixed(1)}k`
    : nombre.toString()

const GRADUATION = { fontSize: '0.75rem', fill: 'var(--text-mention-grey)' }

const ARRONDI_DES_BARRES: [number, number, number, number] = [
  ARRONDI_DU_HAUT_D_UNE_BARRE,
  ARRONDI_DU_HAUT_D_UNE_BARRE,
  0,
  0,
]

const GRILLE = (
  <CartesianGrid
    horizontal
    vertical={false}
    strokeDasharray="3 3"
    stroke="#ddd"
  />
)

const largeurDesBarres = (nombre: number): number =>
  nombre > BARRES_AU_DELA_DESQUELLES_ELLES_S_AMINCISSENT
    ? LARGEUR_D_UNE_BARRE_AMINCIE
    : LARGEUR_D_UNE_BARRE

const styleDesValeurs = (nombre: number) => ({
  fontSize:
    nombre > BARRES_AU_DELA_DESQUELLES_LES_VALEURS_RAPETISSENT
      ? TAILLE_DES_VALEURS_RAPETISSEES
      : TAILLE_DES_VALEURS,
  fontWeight: 'bold',
  fill: 'var(--text-default-grey)',
})

const valeurAffichee = (label: unknown): string => {
  const count = typeof label === 'number' ? label : Number(label)
  if (!count) {
    return ''
  }
  return enMilliers(count)
}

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
        barSize={largeurDesBarres(displayData.length)}
      >
        {GRILLE}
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
          tickFormatter={(value) => (isEmpty ? '' : enMilliers(value))}
        />
        {!isEmpty && <Tooltip content={CustomTooltip} />}
        <Bar
          dataKey="count"
          isAnimationActive={isAnimationActive}
          fill={isEmpty ? 'var(--blue-france-975-75)' : '#6a6af4'}
          radius={ARRONDI_DES_BARRES}
        >
          {!isEmpty && (
            <LabelList
              dataKey="count"
              position="top"
              style={styleDesValeurs(displayData.length)}
              formatter={valeurAffichee}
            />
          )}
        </Bar>
      </BarChart>
    </div>
  )
}
