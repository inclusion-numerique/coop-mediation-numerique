import { randomBytes } from 'node:crypto'

export const stateAleatoire = (): string => randomBytes(32).toString('hex')
