import { MILLISECONDES_PAR_MINUTE } from '@/libraries/date'

export type DateDEtat =
  | { readonly _tag: 'connue'; readonly le: Date }
  | { readonly _tag: 'inconnue' }

export const DateDEtat = (le: Date | null): DateDEtat =>
  le === null ? { _tag: 'inconnue' } : { _tag: 'connue', le }

const MARGE_D_HORLOGE_EN_MS = MILLISECONDES_PAR_MINUTE

export const dateDEtatDeLaPasse = (debut: Date): Date =>
  new Date(debut.getTime() - MARGE_D_HORLOGE_EN_MS)

export const remplaceLEtat = ({
  recu,
  stocke,
}: {
  readonly recu: Date
  readonly stocke: DateDEtat
}): boolean =>
  stocke._tag === 'inconnue' || recu.getTime() > stocke.le.getTime()

const FRAICHEUR_EN_MINUTES = 5
const FRAICHEUR_EN_MS = FRAICHEUR_EN_MINUTES * MILLISECONDES_PAR_MINUTE

export const limiteDeFraicheur = (maintenant: Date): Date =>
  new Date(maintenant.getTime() - FRAICHEUR_EN_MS)

export const estFraiche = ({
  stocke,
  maintenant,
}: {
  readonly stocke: DateDEtat
  readonly maintenant: Date
}): boolean =>
  stocke._tag === 'connue' &&
  stocke.le.getTime() > limiteDeFraicheur(maintenant).getTime()
