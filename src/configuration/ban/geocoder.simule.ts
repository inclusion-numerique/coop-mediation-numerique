import type { Feature } from '@/libraries/ban'
import { AVENUE_DE_SEGUR } from './reponses-simulees'

const REPONSES: ReadonlyMap<string, Feature> = new Map([
  ['20 AVENUE DE SEGUR, 75007 PARIS', AVENUE_DE_SEGUR],
])

export const geocoderSimule = async (
  requete: string,
): Promise<Feature | null> => REPONSES.get(requete) ?? null
