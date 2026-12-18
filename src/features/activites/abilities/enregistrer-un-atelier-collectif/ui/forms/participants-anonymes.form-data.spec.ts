import { describe, expect, it } from 'vitest'
import {
  nombreDeGenresNonCommuniques,
  nombreDeStatutsSociauxNonCommuniques,
  nombreDeTranchesDAgeNonCommuniquees,
  participantsAnonymesDefault,
} from '@/features/activites/abilities/enregistrer-un-atelier-collectif/ui/forms/participants-anonymes.form-data'
import {
  GENRES,
  STATUTS_SOCIAUX,
  TRANCHES_D_AGE,
} from '@/features/activites/domain'

describe('participantsAnonymes', () => {
  describe('ParticipantsAnonymesCraCollectifData', () => {
    const participantsAnonymes = participantsAnonymesDefault

    const genreKeys = GENRES.map((genre) => `genre${genre}` as const)

    const trancheAgeKeys = TRANCHES_D_AGE.map(
      (trancheAge) => `trancheAge${trancheAge}` as const,
    )

    const statutSocialKeys = STATUTS_SOCIAUX.map(
      (statutSocial) => `statutSocial${statutSocial}` as const,
    )

    it('has a total', () => {
      expect(participantsAnonymes.total).toEqual(0)
    })

    it.each([...genreKeys, ...trancheAgeKeys, ...statutSocialKeys])(
      'has a count for %s',
      (key) => {
        expect(participantsAnonymes[key]).toEqual(0)
      },
    )

    it('has no additional counts', () => {
      const { total: _total, ...enumCounts } = participantsAnonymes

      const modelKeys = [
        'dejaAccompagne',
        ...genreKeys,
        ...trancheAgeKeys,
        ...statutSocialKeys,
      ]

      expect(Object.keys(enumCounts)).toEqual(modelKeys)
    })
  })

  it('remains 2 genres non communiqués when there is 7 bénéficiaires anonymes and 3 genres féminin and 2 genres masculin are already set', () => {
    const data = {
      total: 7,
      genreFeminin: 3,
      genreMasculin: 2,
    }

    const result = nombreDeGenresNonCommuniques(data)

    expect(result).toEqual(2)
  })

  it('laisse en tranche d’âge non communiquée ce que les tranches renseignées ne couvrent pas', () => {
    expect(
      nombreDeTranchesDAgeNonCommuniquees({
        total: 100,
        trancheAgeMoinsDeDouze: 1,
        trancheAgeDouzeDixHuit: 2,
        trancheAgeDixHuitVingtQuatre: 4,
        trancheAgeVingtCinqTrenteNeuf: 8,
        trancheAgeQuaranteCinquanteNeuf: 16,
        trancheAgeSoixanteSoixanteNeuf: 32,
        trancheAgeSoixanteDixPlus: 30,
      }),
    ).toBe(7)
  })

  it('laisse en statut social non communiqué ce que les statuts renseignés ne couvrent pas', () => {
    expect(
      nombreDeStatutsSociauxNonCommuniques({
        total: 50,
        statutSocialScolarise: 1,
        statutSocialSansEmploi: 2,
        statutSocialEnEmploi: 4,
        statutSocialRetraite: 8,
      }),
    ).toBe(35)
  })

  it.each([
    ['genres', nombreDeGenresNonCommuniques],
    ['tranches d’âge', nombreDeTranchesDAgeNonCommuniquees],
    ['statuts sociaux', nombreDeStatutsSociauxNonCommuniques],
  ])(
    'ne compte aucun participant aux %s non communiqués d’une saisie vide',
    (_, nonCommuniques) => {
      expect(nonCommuniques({})).toBe(0)
    },
  )
})
