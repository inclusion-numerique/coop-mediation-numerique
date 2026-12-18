import { describe, expect, it } from 'vitest'
import type { LigneMediateurDuLieu } from './mediateur-du-lieu.select'
import { versMediateurDuLieu } from './mediateur-du-lieu.transfer'

type Coordination = LigneMediateurDuLieu['mediateur']['coordinations'][number]

const coordination = (
  surcharge: Partial<Coordination['coordinateur']['user']> = {},
): Coordination => ({
  coordinateur: {
    user: {
      id: 'c1b2c3d4-0000-4000-8000-000000000005',
      firstName: null,
      lastName: 'Durand',
      name: null,
      email: 'durand@example.org',
      personneMain: null,
      ...surcharge,
    },
  },
})

const ligne: LigneMediateurDuLieu = {
  id: 'c1b2c3d4-0000-4000-8000-000000000001',
  mediateur: {
    id: 'c1b2c3d4-0000-4000-8000-000000000002',
    user: {
      id: 'c1b2c3d4-0000-4000-8000-000000000003',
      firstName: 'Camille',
      lastName: null,
      name: null,
      email: 'Camille@example.org',
      personneMain: null,
      coordinateur: null,
    },
    coordinations: [],
    _count: { enActivite: 1 },
    activites: [],
  },
}

describe('traduction d’un médiateur du lieu', () => {
  it('traduit un médiateur hors dispositif qui n’a jamais exercé ici', () => {
    expect(versMediateurDuLieu(ligne)).toEqual({
      rattachementId: 'c1b2c3d4-0000-4000-8000-000000000001',
      mediateurId: 'c1b2c3d4-0000-4000-8000-000000000002',
      acteurId: 'c1b2c3d4-0000-4000-8000-000000000003',
      nomAffiche: 'Camille',
      courriel: 'camille@example.org',
      profil: 'Mediateur',
      nombreDeLieux: 1,
      coordinateurs: [],
      derniereActiviteIci: { _tag: 'Jamais' },
    })
  })

  it('traduit un coordinateur du dispositif, sa dernière activité ici et ses coordinateurs', () => {
    expect(
      versMediateurDuLieu({
        ...ligne,
        mediateur: {
          ...ligne.mediateur,
          user: {
            ...ligne.mediateur.user,
            personneMain: {
              conseillerNumeriqueEnPoste: { personneId: 1 },
            },
            coordinateur: { id: 'c1b2c3d4-0000-4000-8000-000000000004' },
          },
          coordinations: [
            {
              coordinateur: {
                user: {
                  id: 'c1b2c3d4-0000-4000-8000-000000000005',
                  firstName: null,
                  lastName: 'Durand',
                  name: null,
                  email: 'durand@example.org',
                  personneMain: null,
                },
              },
            },
          ],
          activites: [{ date: new Date('2026-05-04') }],
        },
      }),
    ).toMatchObject({
      profil: 'CoordinateurConseillerNumerique',
      coordinateurs: [
        {
          acteurId: 'c1b2c3d4-0000-4000-8000-000000000005',
          nomAffiche: 'Durand',
          departement: '75',
        },
      ],
      derniereActiviteIci: { _tag: 'Le', date: new Date('2026-05-04') },
    })
  })

  it('écarte un rattachement au courriel invalide', () => {
    expect(
      versMediateurDuLieu({
        ...ligne,
        mediateur: {
          ...ligne.mediateur,
          user: { ...ligne.mediateur.user, email: 'invalide' },
        },
      }),
    ).toBeNull()
  })

  it.each<[string, Partial<LigneMediateurDuLieu>]>([
    ['à l’identifiant de rattachement invalide', { id: 'invalide' }],
    [
      'à l’identifiant de médiateur invalide',
      { mediateur: { ...ligne.mediateur, id: 'invalide' } },
    ],
    [
      'à l’identifiant d’utilisateur invalide',
      {
        mediateur: {
          ...ligne.mediateur,
          user: { ...ligne.mediateur.user, id: 'invalide' },
        },
      },
    ],
    [
      'au nombre de lieux négatif',
      { mediateur: { ...ligne.mediateur, _count: { enActivite: -1 } } },
    ],
  ])('écarte un rattachement %s', (_cas, surcharge) => {
    expect(versMediateurDuLieu({ ...ligne, ...surcharge })).toBeNull()
  })

  it('situe un coordinateur dans le département de son employeuse', () => {
    expect(
      versMediateurDuLieu({
        ...ligne,
        mediateur: {
          ...ligne.mediateur,
          coordinations: [
            coordination({
              personneMain: { employeuseActuelle: { codeInsee: '69123' } },
            }),
          ],
        },
      })?.coordinateurs,
    ).toMatchObject([{ departement: '69' }])
  })

  it('situe par défaut un coordinateur sans employeuse', () => {
    expect(
      versMediateurDuLieu({
        ...ligne,
        mediateur: {
          ...ligne.mediateur,
          coordinations: [
            coordination({ personneMain: { employeuseActuelle: null } }),
          ],
        },
      })?.coordinateurs,
    ).toMatchObject([{ departement: '75' }])
  })

  it('écarte un coordinateur à l’identifiant invalide', () => {
    expect(
      versMediateurDuLieu({
        ...ligne,
        mediateur: {
          ...ligne.mediateur,
          coordinations: [coordination({ id: 'invalide' })],
        },
      })?.coordinateurs,
    ).toEqual([])
  })
})
