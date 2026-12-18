import { describe, expect, it } from 'vitest'
import type { UniteLegale } from '@/libraries/recherche-entreprises/api-entreprise-api-models'
import { etablissementsDepuisUniteLegale } from '@/libraries/recherche-entreprises/etablissements-depuis-unite-legale'

const uniteLegale = (
  etablissement: {
    readonly [K in keyof UniteLegale['matching_etablissements'][number]]?:
      | UniteLegale['matching_etablissements'][number][K]
      | undefined
  },
  unite: Partial<UniteLegale> = {},
): UniteLegale =>
  ({
    nom_raison_sociale: 'RAISON SOCIALE',
    nom_complet: 'NOM COMPLET',
    nature_juridique: '9220',
    ...unite,
    matching_etablissements: [
      {
        adresse: '1 RUE DE L’EXEMPLE 75001 VILLE',
        code_postal: '75001',
        commune: '75101',
        libelle_commune: 'VILLE',
        est_siege: true,
        etat_administratif: 'A',
        siret: '12345678900011',
        ...etablissement,
      },
    ],
  }) as unknown as UniteLegale

describe('etablissementsDepuisUniteLegale', () => {
  it('reprend le code postal de l’établissement', () => {
    expect(etablissementsDepuisUniteLegale(uniteLegale({}))).toMatchObject([
      { siret: '12345678900011', codePostal: '75001' },
    ])
  })

  it('rend une chaîne vide quand l’API n’a pas de code postal', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ code_postal: undefined })),
    ).toMatchObject([{ codePostal: '' }])
  })

  it('retire du libellé de voie le code postal et la commune que l’API répète', () => {
    expect(etablissementsDepuisUniteLegale(uniteLegale({}))).toMatchObject([
      { adresse: '1 Rue de l’Exemple' },
    ])
  })

  it('retire la localité sans tenir compte de la casse', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ adresse: '1 rue de l’exemple 75001 ville' }),
      ),
    ).toMatchObject([{ adresse: '1 Rue de l’Exemple' }])
  })

  it('retire la localité d’une adresse qui finit par des blancs', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ adresse: '1 RUE DE L’EXEMPLE 75001 VILLE  ' }),
      ),
    ).toMatchObject([{ adresse: '1 Rue de l’Exemple' }])
  })

  it('retire la commune seule quand le code postal manque', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({
          adresse: '1 RUE DE L’EXEMPLE VILLE',
          code_postal: undefined,
        }),
      ),
    ).toMatchObject([{ adresse: '1 Rue de l’Exemple' }])
  })

  it('rend l’adresse intacte quand la localité manque', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({
          adresse: ' 1 RUE DE L’EXEMPLE ',
          code_postal: undefined,
          libelle_commune: '',
        }),
      ),
    ).toMatchObject([{ adresse: ' 1 Rue de l’Exemple ' }])
  })

  it('retire les blancs entre la voie et la localité', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ adresse: '1 RUE DE L’EXEMPLE   75001 VILLE' }),
      ),
    ).toMatchObject([{ adresse: '1 Rue de l’Exemple' }])
  })

  it('ne coupe pas un mot qui se termine par la commune', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({
          adresse: '1 RUE DE GRANDEVILLE',
          code_postal: undefined,
        }),
      ),
    ).toMatchObject([{ adresse: '1 Rue de Grandeville' }])
  })

  it('laisse intacte une adresse qui ne se termine pas par la localité', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ adresse: '1 RUE DE L’EXEMPLE CEDEX 01' }),
      ),
    ).toMatchObject([{ adresse: '1 Rue de l’Exemple Cedex 01' }])
  })

  it('ne vide pas la voie quand l’adresse se réduit à la localité', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ adresse: '75001 VILLE' })),
    ).toMatchObject([{ adresse: '75001 Ville' }])
  })

  it('traduit `[NON-DIFFUSIBLE]` en absence, sans perdre la commune', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({
          adresse: '[NON-DIFFUSIBLE]',
          code_postal: '[NON-DIFFUSIBLE]',
          commune: '24557',
          libelle_commune: 'COMMUNE',
        }),
      ),
    ).toMatchObject([
      { adresse: '', codePostal: '', commune: 'Commune', codeInsee: '24557' },
    ])
  })

  it.each([
    ' [NON-DIFFUSIBLE] ',
    '[NON DIFFUSIBLE]',
    '[NONDIFFUSIBLE]',
    '[non-diffusible]',
  ])('reconnaît la mention « %s » comme une absence', (codePostal) => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ code_postal: codePostal })),
    ).toMatchObject([{ codePostal: '' }])
  })

  it.each(['A [NON-DIFFUSIBLE]', '[NON-DIFFUSIBLE] A'])(
    'garde une valeur qui ne fait que contenir la mention « %s »',
    (codePostal) => {
      expect(
        etablissementsDepuisUniteLegale(
          uniteLegale({ code_postal: codePostal }),
        ),
      ).toMatchObject([{ codePostal }])
    },
  )

  it('nomme le siège par la raison sociale, même s’il a une enseigne', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ est_siege: true, liste_enseignes: ['ENSEIGNE'] }),
      ),
    ).toMatchObject([{ nom: 'Raison Sociale' }])
  })

  it('nomme un établissement secondaire par son enseigne et la raison sociale', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ est_siege: false, liste_enseignes: ['ENSEIGNE'] }),
      ),
    ).toMatchObject([{ nom: 'Enseigne · Raison Sociale' }])
  })

  it('nomme un établissement secondaire sans enseigne par la raison sociale', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ est_siege: false })),
    ).toMatchObject([{ nom: 'Raison Sociale' }])
  })

  it('ne répète pas une enseigne identique à la raison sociale', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ est_siege: false, liste_enseignes: ['RAISON SOCIALE'] }),
      ),
    ).toMatchObject([{ nom: 'Raison Sociale' }])
  })

  it('nomme le siège par le nom complet quand la raison sociale manque', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({}, { nom_raison_sociale: null }),
      ),
    ).toMatchObject([{ nom: 'Nom Complet' }])
  })

  it('nomme un établissement secondaire sans raison sociale par son enseigne et le nom complet', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale(
          { est_siege: false, liste_enseignes: ['ENSEIGNE'] },
          { nom_raison_sociale: null },
        ),
      ),
    ).toMatchObject([{ nom: 'Enseigne · Nom Complet' }])
  })

  it('donne à chaque établissement la typologie de l’unité légale', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({}, { nature_juridique: '7220' }),
      ),
    ).toMatchObject([{ typologie: 'CD' }])
  })

  it('écarte les établissements fermés', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ etat_administratif: 'F' })),
    ).toEqual([])
  })
})
