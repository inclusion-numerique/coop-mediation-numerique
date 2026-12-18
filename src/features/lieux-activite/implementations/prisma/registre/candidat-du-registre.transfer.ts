import {
  CodeInsee,
  CodePostal,
} from '@gouvfr-anct/lieux-de-mediation-numerique'
import type { LieuCandidat } from '@/features/lieux-activite/domain/lieu-identite'
import { voieDuRegistre } from '../../../domain/registre/voie-du-registre'
import type { InscriptionPourLaCorrelation } from './candidat-du-registre.select'

export const candidatDuRegistre = (
  inscription: InscriptionPourLaCorrelation,
): LieuCandidat | null =>
  inscription.adresse == null
    ? null
    : {
        id: `${inscription.id}`,
        nom: inscription.nom,
        adresse: voieDuRegistre(inscription.adresse),
        commune: inscription.adresse.nomCommune,
        codePostal: CodePostal.safe(inscription.adresse.codePostal),
        codeInsee: CodeInsee.safe(inscription.adresse.codeInsee),
        localisation: null,
        suppression: null,
        typologies: inscription.typologies,
      }
