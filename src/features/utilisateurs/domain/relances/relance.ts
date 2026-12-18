import { z } from 'zod'
import { MILLISECONDES_PAR_JOUR } from '@/libraries/date'
import { defineModel, type Model } from '@/libraries/model'
import {
  AVERTISSEMENT_EN_JOURS,
  DEUXIEME_RELANCE_EN_JOURS,
  PREMIERE_RELANCE_EN_JOURS,
  TROISIEME_RELANCE_EN_JOURS,
} from './paliers'

export const relances = [
  'Aucune',
  'J7',
  'J30',
  'J60',
  'AvertissementJ90',
] as const

export const Relance = defineModel(z.enum(relances).brand<'Relance'>())

export type Relance = Model.TypeOf<typeof Relance>

export type PhaseDeRelance = 'Inscription' | 'Nouveau'

export type PalierDeRelance =
  | typeof PREMIERE_RELANCE_EN_JOURS
  | typeof DEUXIEME_RELANCE_EN_JOURS
  | typeof TROISIEME_RELANCE_EN_JOURS

export type ActionDeRelance =
  | { readonly _tag: 'Rien' }
  | { readonly _tag: 'Relancer'; readonly palier: PalierDeRelance }
  | {
      readonly _tag: 'Avertir'
      readonly suppressionLe: Date
      readonly joursRestants: number
    }
  | { readonly _tag: 'Effacer' }
  | { readonly _tag: 'Reinitialiser' }

export type SituationDeRelance = {
  readonly phase: PhaseDeRelance
  readonly depuis: Date
  readonly relance: Relance
  readonly suppressionAnnoncee: Date | null
  readonly aProduit: boolean
}

const AVERTISSEMENT = AVERTISSEMENT_EN_JOURS
const EFFACEMENT = 105
const PREAVIS = 14

type Regle = {
  readonly action: (
    situation: SituationDeRelance,
    maintenant: Date,
  ) => ActionDeRelance
  readonly apresJours: number
  readonly relancesAttendues: readonly Relance[]
}

const avertir = (
  { depuis }: SituationDeRelance,
  maintenant: Date,
): ActionDeRelance => {
  const echeance = Math.max(
    depuis.getTime() + EFFACEMENT * MILLISECONDES_PAR_JOUR,
    maintenant.getTime() + PREAVIS * MILLISECONDES_PAR_JOUR,
  )

  return {
    _tag: 'Avertir',
    suppressionLe: new Date(echeance),
    joursRestants: Math.ceil(
      (echeance - maintenant.getTime()) / MILLISECONDES_PAR_JOUR,
    ),
  }
}

const relancer = (palier: PalierDeRelance) => (): ActionDeRelance => ({
  _tag: 'Relancer',
  palier,
})

const effacerALEcheance = (
  situation: SituationDeRelance,
  maintenant: Date,
): ActionDeRelance => {
  if (situation.suppressionAnnoncee === null) {
    return avertir(situation, maintenant)
  }
  return maintenant.getTime() >= situation.suppressionAnnoncee.getTime()
    ? { _tag: 'Effacer' }
    : { _tag: 'Rien' }
}

const R = (valeur: (typeof relances)[number]): Relance => Relance(valeur)

const reglesParPhase: Record<PhaseDeRelance, readonly Regle[]> = {
  Inscription: [
    {
      action: effacerALEcheance,
      apresJours: EFFACEMENT,
      relancesAttendues: [R('AvertissementJ90')],
    },
    {
      action: avertir,
      apresJours: AVERTISSEMENT,
      relancesAttendues: [R('Aucune'), R('J60')],
    },
    {
      action: relancer(TROISIEME_RELANCE_EN_JOURS),
      apresJours: TROISIEME_RELANCE_EN_JOURS,
      relancesAttendues: [R('J30')],
    },
    {
      action: relancer(DEUXIEME_RELANCE_EN_JOURS),
      apresJours: DEUXIEME_RELANCE_EN_JOURS,
      relancesAttendues: [R('J7')],
    },
    {
      action: relancer(PREMIERE_RELANCE_EN_JOURS),
      apresJours: PREMIERE_RELANCE_EN_JOURS,
      relancesAttendues: [R('Aucune')],
    },
  ],
  Nouveau: [
    {
      action: effacerALEcheance,
      apresJours: EFFACEMENT,
      relancesAttendues: [R('AvertissementJ90')],
    },
    {
      action: avertir,
      apresJours: AVERTISSEMENT,
      relancesAttendues: [R('Aucune'), R('J60')],
    },
    {
      action: relancer(TROISIEME_RELANCE_EN_JOURS),
      apresJours: TROISIEME_RELANCE_EN_JOURS,
      relancesAttendues: [R('Aucune'), R('J30')],
    },
    {
      action: relancer(DEUXIEME_RELANCE_EN_JOURS),
      apresJours: DEUXIEME_RELANCE_EN_JOURS,
      relancesAttendues: [R('Aucune'), R('J7')],
    },
    {
      action: relancer(PREMIERE_RELANCE_EN_JOURS),
      apresJours: PREMIERE_RELANCE_EN_JOURS,
      relancesAttendues: [R('Aucune')],
    },
  ],
}

const DELAI_DE_REINITIALISATION = PREMIERE_RELANCE_EN_JOURS

export const actionDeRelance = (
  situation: SituationDeRelance,
  maintenant: Date,
): ActionDeRelance => {
  if (situation.aProduit) {
    return { _tag: 'Rien' }
  }

  const jours =
    (maintenant.getTime() - situation.depuis.getTime()) / MILLISECONDES_PAR_JOUR

  const regle = reglesParPhase[situation.phase].find(
    ({ apresJours, relancesAttendues }) =>
      jours > apresJours && relancesAttendues.includes(situation.relance),
  )

  if (regle !== undefined) {
    return regle.action(situation, maintenant)
  }

  return jours <= DELAI_DE_REINITIALISATION && situation.relance !== 'Aucune'
    ? { _tag: 'Reinitialiser' }
    : { _tag: 'Rien' }
}

const RELANCE_DU_PALIER = {
  [PREMIERE_RELANCE_EN_JOURS]: 'J7',
  [DEUXIEME_RELANCE_EN_JOURS]: 'J30',
  [TROISIEME_RELANCE_EN_JOURS]: 'J60',
} as const satisfies Record<PalierDeRelance, (typeof relances)[number]>

type ActionANoter = Extract<
  ActionDeRelance,
  { readonly _tag: 'Relancer' | 'Avertir' | 'Reinitialiser' }
>

export const relanceApres = (action: ActionANoter): Relance => {
  if (action._tag === 'Relancer') {
    return Relance(RELANCE_DU_PALIER[action.palier])
  }
  if (action._tag === 'Avertir') {
    return Relance('AvertissementJ90')
  }
  return Relance('Aucune')
}

export const suppressionAnnonceeApres = (
  action: ActionDeRelance,
): Date | null => (action._tag === 'Avertir' ? action.suppressionLe : null)
