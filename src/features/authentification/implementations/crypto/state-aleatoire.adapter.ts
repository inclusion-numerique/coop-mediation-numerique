import { randomBytes } from 'node:crypto'

const OCTETS_D_ALEA_DU_STATE = 32

export const stateAleatoire = (): string =>
  randomBytes(OCTETS_D_ALEA_DU_STATE).toString('hex')
