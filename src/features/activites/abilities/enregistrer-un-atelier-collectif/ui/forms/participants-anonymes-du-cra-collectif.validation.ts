import z from 'zod'
import { numberToString } from '@/libraries/nombre'
import { PARTICIPANTS_ANONYMES_MAXIMUM } from '../../../../domain'

const participantsAnonymesMaxLocaleString = numberToString(
  PARTICIPANTS_ANONYMES_MAXIMUM,
)

const nombreDeParticipants = (description: string) =>
  z.coerce
    .number<number>({ error: 'Veuillez renseigner un nombre' })
    .int({ message: 'Veuillez renseigner un nombre entier' })
    .max(
      PARTICIPANTS_ANONYMES_MAXIMUM,
      `Le nombre ${description} ne doit pas dépasser ${participantsAnonymesMaxLocaleString}`,
    )

const somme = (nombres: readonly number[]): number =>
  nombres.reduce((total, nombre) => total + nombre, 0)

const DEPASSEMENT_DU_TOTAL = {
  message:
    'La somme des données socio-démographiques dépasse le total des bénéficiaires anonymes',
  path: ['total'],
}

export const ParticipantsAnonymesCraCollectifValidation = z
  .object({
    total: nombreDeParticipants('total de participants anonymes'),
    dejaAccompagne: nombreDeParticipants('de participants déjà accompagnés'),
    genreFeminin: nombreDeParticipants(
      'de participants anonymes de genre féminin',
    ),
    genreMasculin: nombreDeParticipants(
      'de participants anonymes de genre masculin',
    ),
    genreNonCommunique: nombreDeParticipants(
      'de participants anonymes de genre non communiqué',
    ),
    trancheAgeMoinsDeDouze: nombreDeParticipants(
      'de participants anonymes de tranche d’âge moins de douze',
    ),
    trancheAgeDouzeDixHuit: nombreDeParticipants(
      'de participants anonymes de tranche d’âge douze à dix-huit',
    ),
    trancheAgeDixHuitVingtQuatre: nombreDeParticipants(
      'de participants anonymes de tranche d’âge 18-24 ans',
    ),
    trancheAgeVingtCinqTrenteNeuf: nombreDeParticipants(
      'de participants anonymes de tranche d’âge 25-39 ans',
    ),
    trancheAgeQuaranteCinquanteNeuf: nombreDeParticipants(
      'de participants anonymes de tranche d’âge 40-59 ans',
    ),
    trancheAgeSoixanteSoixanteNeuf: nombreDeParticipants(
      'de participants anonymes de tranche d’âge 60-69 ans',
    ),
    trancheAgeSoixanteDixPlus: nombreDeParticipants(
      'de participants anonymes de tranche d’âge 70 ans et plus',
    ),
    trancheAgeNonCommunique: nombreDeParticipants(
      'de participants anonymes de tranche d’âge non communiqué',
    ),
    statutSocialScolarise: nombreDeParticipants(
      'de participants anonymes scolarisés',
    ),
    statutSocialSansEmploi: nombreDeParticipants(
      'de participants anonymes sans emploi',
    ),
    statutSocialEnEmploi: nombreDeParticipants(
      'de participants anonymes en emploi',
    ),
    statutSocialRetraite: nombreDeParticipants(
      'de participants anonymes retraités',
    ),
    statutSocialNonCommunique: nombreDeParticipants(
      'de participants anonymes de statut social non communiqué',
    ),
  })
  .refine((data) => data.dejaAccompagne <= data.total, DEPASSEMENT_DU_TOTAL)
  .refine(
    (data) =>
      somme([data.genreFeminin, data.genreMasculin, data.genreNonCommunique]) <=
      data.total,
    DEPASSEMENT_DU_TOTAL,
  )
  .refine(
    (data) =>
      somme([
        data.trancheAgeMoinsDeDouze,
        data.trancheAgeDouzeDixHuit,
        data.trancheAgeDixHuitVingtQuatre,
        data.trancheAgeVingtCinqTrenteNeuf,
        data.trancheAgeQuaranteCinquanteNeuf,
        data.trancheAgeSoixanteSoixanteNeuf,
        data.trancheAgeSoixanteDixPlus,
        data.trancheAgeNonCommunique,
      ]) <= data.total,
    DEPASSEMENT_DU_TOTAL,
  )
  .refine(
    (data) =>
      somme([
        data.statutSocialScolarise,
        data.statutSocialSansEmploi,
        data.statutSocialEnEmploi,
        data.statutSocialRetraite,
        data.statutSocialNonCommunique,
      ]) <= data.total,
    DEPASSEMENT_DU_TOTAL,
  )

export type ParticipantsAnonymesCraCollectifData = {
  total: number

  dejaAccompagne: number

  genreFeminin: number
  genreMasculin: number
  genreNonCommunique: number

  trancheAgeMoinsDeDouze: number
  trancheAgeDouzeDixHuit: number
  trancheAgeDixHuitVingtQuatre: number
  trancheAgeVingtCinqTrenteNeuf: number
  trancheAgeQuaranteCinquanteNeuf: number
  trancheAgeSoixanteSoixanteNeuf: number
  trancheAgeSoixanteDixPlus: number
  trancheAgeNonCommunique: number

  statutSocialScolarise: number
  statutSocialSansEmploi: number
  statutSocialEnEmploi: number
  statutSocialRetraite: number
  statutSocialNonCommunique: number
}
