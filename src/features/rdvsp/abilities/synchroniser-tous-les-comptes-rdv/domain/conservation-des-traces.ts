import { MILLISECONDES_PAR_JOUR } from '@/libraries/date'

const CONSERVATION_DES_TRACES_EN_MS = MILLISECONDES_PAR_JOUR

export const limiteDeConservationDesTraces = (maintenant: Date): Date =>
  new Date(maintenant.getTime() - CONSERVATION_DES_TRACES_EN_MS)
