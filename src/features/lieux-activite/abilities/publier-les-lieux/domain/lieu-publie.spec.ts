import { Service } from '@gouvfr-anct/lieux-de-mediation-numerique'
import { describe, expect, it } from 'vitest'
import { LieuPublieSchema } from './lieu-publie'

const lieu = (champs: Record<string, unknown> = {}) => ({
  id: 'e4b5f0d4-5a1f-4a5a-9a4e-2e1c9f0b1d2c',
  nom: 'Espace numérique de Reims',
  adresse: {
    voie: '12 rue de la Paix',
    code_postal: '51100',
    code_insee: '51454',
    commune: 'Reims',
  },
  services: [Service.AideAuxDemarchesAdministratives],
  ...champs,
})

const publie = (champs: Record<string, unknown> = {}) =>
  LieuPublieSchema.safeParse(lieu(champs))

describe('ce que la coop verse à la cartographie nationale', () => {
  it('publie un lieu qui porte ce qu’il faut pour être désigné', () => {
    expect(publie().success).toBe(true)
  })

  describe('un champ facultatif invalide se perd, le lieu reste', () => {
    it.each<[string, unknown]>([
      ['horaires', 'tous les jours sauf le mardi'],
      ['prise_rdv', 'appelez-nous'],
      ['fiche_acces_libre', 'https://acceslibre.fr/fiche'],
      ['localisation', { latitude: 120, longitude: 0 }],
      ['contact', { telephone: '00' }],
      ['presentation', { resume: 'x'.repeat(281) }],
      ['typologies', ['PAS_UNE_TYPOLOGIE']],
      ['source', '   '],
      ['autres_formations_labels', ['Label local', '   ']],
    ])('%s', (champ, valeur) => {
      expect(LieuPublieSchema.parse(lieu({ [champ]: valeur }))).toMatchObject({
        [champ]: undefined,
      })
    })
  })

  describe('un champ obligatoire invalide retire le lieu', () => {
    it.each<[string, unknown]>([
      ['nom', '   '],
      ['adresse', { voie: '', code_postal: '51100', commune: 'Reims' }],
      ['adresse', undefined],
      ['services', []],
      ['id', ''],
    ])('%s', (champ, valeur) => {
      expect(publie({ [champ]: valeur }).success).toBe(false)
    })
  })

  it('dit pourquoi un lieu sans service est retiré', () => {
    expect(publie({ services: [] }).error?.issues).toMatchObject([
      {
        path: ['services'],
        message: 'Un lieu doit annoncer au moins un service',
      },
    ])
  })

  it('garde le contact quand plusieurs sites web sont déclarés', () => {
    const resultat = LieuPublieSchema.parse(
      lieu({
        contact: {
          telephone: '+33180059880',
          courriels: ['contact@example.fr'],
          site_web: ['https://un.example.fr', 'https://deux.example.fr'],
        },
      }),
    )

    expect(resultat.contact).toMatchObject({
      telephone: '+33180059880',
      site_web: ['https://deux.example.fr', 'https://un.example.fr'],
    })
  })

  it('perd le contact entier si un site web en contient plusieurs', () => {
    const resultat = LieuPublieSchema.parse(
      lieu({
        contact: {
          telephone: '+33180059880',
          site_web: ['https://un.example.fr|https://deux.example.fr'],
        },
      }),
    )

    expect(resultat.contact).toBeUndefined()
  })

  it('dédoublonne et ordonne les listes', () => {
    const resultat = LieuPublieSchema.parse(
      lieu({
        services: [
          Service.UtilisationSecuriseeDuNumerique,
          Service.AideAuxDemarchesAdministratives,
          Service.AideAuxDemarchesAdministratives,
        ],
      }),
    )

    expect(resultat.services).toEqual([
      Service.AideAuxDemarchesAdministratives,
      Service.UtilisationSecuriseeDuNumerique,
    ])
  })

  it('dédoublonne et ordonne les autres formations et labels', () => {
    expect(
      LieuPublieSchema.parse(
        lieu({
          autres_formations_labels: [
            'Label maison',
            'Atelier local',
            'Label maison',
          ],
        }),
      ).autres_formations_labels,
    ).toEqual(['Atelier local', 'Label maison'])
  })
})
