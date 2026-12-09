import {
  type Adresse,
  memeCommune,
  normaliserAdresse,
} from '@gouvfr-anct/lieux-de-mediation-numerique'

const dansLaMemeCommune = (une: Adresse, autre: Adresse): boolean =>
  memeCommune(une.code_insee, autre.code_insee) ||
  (une.code_postal === autre.code_postal &&
    normaliserAdresse(une.commune) === normaliserAdresse(autre.commune))

export const memeAdresse = (
  une: Adresse | null,
  autre: Adresse | null,
): boolean =>
  une == null || autre == null
    ? une == null && autre == null
    : dansLaMemeCommune(une, autre) &&
      normaliserAdresse(une.voie) === normaliserAdresse(autre.voie)
