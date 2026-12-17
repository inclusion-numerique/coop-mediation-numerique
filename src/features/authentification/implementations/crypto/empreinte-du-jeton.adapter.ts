import { createHash } from 'node:crypto'

export const empreinteDuJeton = (jeton: string): string =>
  createHash('sha256').update(jeton).digest('hex')
