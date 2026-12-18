import { Commune, type CommuneComptee } from '../../../domain'

export const communeComptee = (colonnes: {
  readonly nom: string | null
  readonly codePostal: string | null
  readonly codeInsee: string | null
}): CommuneComptee => {
  const lue = Commune.schema.safeParse(colonnes)
  return lue.success
    ? { type: 'Renseignee', commune: lue.data }
    : { type: 'NonCommuniquee' }
}
