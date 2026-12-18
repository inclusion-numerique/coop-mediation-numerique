import { describe, expect, it } from 'vitest'
import { getTypologieFromApiEntreprise } from './typologie-from-api-entreprise'

const SANS_COMPLEMENT = {
  est_association: false,
  est_ess: false,
  est_siae: false,
}

describe('typologie d’une unité légale', () => {
  it.each([
    { nature_juridique: '7220', typologie: 'CD' },
    { nature_juridique: '7340', typologie: 'EPCI' },
    { nature_juridique: '7341', typologie: 'EPCI' },
    { nature_juridique: '7342', typologie: 'EPCI' },
    { nature_juridique: '7343', typologie: 'EPCI' },
    { nature_juridique: '7344', typologie: 'EPCI' },
    { nature_juridique: '7345', typologie: 'EPCI' },
    { nature_juridique: '7346', typologie: 'CC' },
    { nature_juridique: '7347', typologie: 'EPCI' },
    { nature_juridique: '7348', typologie: 'EPCI' },
    { nature_juridique: '7361', typologie: 'CCAS' },
    { nature_juridique: '7367', typologie: 'CIAS' },
  ])(
    'déduit $typologie de la nature juridique $nature_juridique',
    ({ nature_juridique, typologie }) => {
      expect(getTypologieFromApiEntreprise({ nature_juridique })).toBe(
        typologie,
      )
    },
  )

  it('reconnaît une association avant sa nature juridique', () => {
    expect(
      getTypologieFromApiEntreprise({
        nature_juridique: '7220',
        complements: { ...SANS_COMPLEMENT, est_association: true },
      }),
    ).toBe('ASSO')
  })

  it('préfère la nature juridique à l’économie sociale et solidaire', () => {
    expect(
      getTypologieFromApiEntreprise({
        nature_juridique: '7220',
        complements: { ...SANS_COMPLEMENT, est_ess: true },
      }),
    ).toBe('CD')
  })

  it('reconnaît une structure de l’économie sociale et solidaire avant l’insertion', () => {
    expect(
      getTypologieFromApiEntreprise({
        nature_juridique: '9220',
        complements: { ...SANS_COMPLEMENT, est_ess: true, est_siae: true },
      }),
    ).toBe('ESS')
  })

  it('reconnaît une structure d’insertion par l’activité économique', () => {
    expect(
      getTypologieFromApiEntreprise({
        nature_juridique: '9220',
        complements: { ...SANS_COMPLEMENT, est_siae: true },
      }),
    ).toBe('ACIPHC')
  })

  it('ne déduit aucune typologie sans complément ni nature juridique connue', () => {
    expect(
      getTypologieFromApiEntreprise({
        nature_juridique: '9220',
        complements: SANS_COMPLEMENT,
      }),
    ).toBeNull()
  })

  it('ne lit pas une nature juridique héritée de l’objet', () => {
    expect(
      getTypologieFromApiEntreprise({ nature_juridique: 'toString' }),
    ).toBeNull()
  })
})
