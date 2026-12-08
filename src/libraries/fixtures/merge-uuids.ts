import { v5 } from 'uuid'

const ESPACE_DES_IDENTIFIANTS_DE_FIXTURES =
  '5463d588-6ecd-431f-a86d-a7e30a251771'

export const mergeUuids = (a: string, b: string): string =>
  v5(a + b, ESPACE_DES_IDENTIFIANTS_DE_FIXTURES)
