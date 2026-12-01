const CONSERVATION_DES_TRACES_EN_MS = 24 * 60 * 60 * 1000

export const limiteDeConservationDesTraces = (maintenant: Date): Date =>
  new Date(maintenant.getTime() - CONSERVATION_DES_TRACES_EN_MS)
