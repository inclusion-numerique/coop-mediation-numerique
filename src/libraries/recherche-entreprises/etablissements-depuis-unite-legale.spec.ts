import { describe, expect, it } from 'vitest'
import type { UniteLegale } from '@/libraries/recherche-entreprises/api-entreprise-api-models'
import { etablissementsDepuisUniteLegale } from '@/libraries/recherche-entreprises/etablissements-depuis-unite-legale'

// Réponse de l'API Recherche d'entreprises réduite à ce que l'adaptateur lit.
const uniteLegale = (
  etablissement: {
    readonly [K in keyof UniteLegale['matching_etablissements'][number]]?:
      | UniteLegale['matching_etablissements'][number][K]
      | undefined
  },
  unite: Partial<UniteLegale> = {},
): UniteLegale =>
  ({
    nom_raison_sociale: 'FONDATION NATIONALE DES SCIENCES POLITIQUES',
    nom_complet: 'FONDATION NATIONALE DES SCIENCES POLITIQUES',
    nature_juridique: '9220',
    ...unite,
    matching_etablissements: [
      {
        adresse: '27 RUE SAINT-GUILLAUME 75007 PARIS',
        code_postal: '75007',
        commune: '75107',
        libelle_commune: 'PARIS',
        est_siege: true,
        etat_administratif: 'A',
        siret: '78430824900019',
        ...etablissement,
      },
    ],
  }) as unknown as UniteLegale

describe('etablissementsDepuisUniteLegale', () => {
  // Cas de production : le code postal était le seul composant d'adresse jamais
  // repris. Vide, il remontait jusqu'à `main.adresse`, et `AdresseEmployeuse`
  // étant totale, l'employeuse s'affichait sans AUCUNE adresse.
  it('reprend le code postal de l’établissement', () => {
    expect(etablissementsDepuisUniteLegale(uniteLegale({}))).toMatchObject([
      { siret: '78430824900019', codePostal: '75007' },
    ])
  })

  it('rend une chaîne vide quand l’API n’a pas de code postal', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ code_postal: undefined })),
    ).toMatchObject([{ codePostal: '' }])
  })

  // L'API rend l'adresse en une seule chaîne, localité comprise. Conservée
  // telle quelle, elle donnait « 27 Rue Saint-Guillaume 75007 Paris, 75007
  // Paris » à l'affichage et faisait échouer le géocodage BAN.
  it('retire du libellé de voie le code postal et la commune que l’API répète', () => {
    expect(etablissementsDepuisUniteLegale(uniteLegale({}))).toMatchObject([
      { adresse: '27 Rue Saint-Guillaume' },
    ])
  })

  it('ne coupe pas un mot qui se termine par la commune', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({
          adresse: '27 RUE DE GRANDPARIS',
          code_postal: undefined,
        }),
      ),
    ).toMatchObject([{ adresse: '27 Rue de Grandparis' }])
  })

  it('laisse intacte une adresse qui ne se termine pas par la localité', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({ adresse: '27 RUE SAINT-GUILLAUME CEDEX 07' }),
      ),
    ).toMatchObject([{ adresse: '27 Rue Saint-Guillaume Cedex 07' }])
  })

  it('ne vide pas la voie quand l’adresse se réduit à la localité', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ adresse: '75007 PARIS' })),
    ).toMatchObject([{ adresse: '75007 Paris' }])
  })

  // Cas de production : SIRENE masque les établissements non diffusibles en
  // rendant `[NON-DIFFUSIBLE]` à la place de la valeur. Transmise telle quelle,
  // la chaîne faisait échouer la validation du code postal, donc l'identité
  // entière, et bloquait l'inscription sans issue (14 employeuses concernées).
  it('traduit `[NON-DIFFUSIBLE]` en absence, sans perdre la commune', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale({
          adresse: '[NON-DIFFUSIBLE]',
          code_postal: '[NON-DIFFUSIBLE]',
          commune: '24557',
          libelle_commune: 'TRELISSAC',
          siret: '89126984700028',
        }),
      ),
    ).toMatchObject([
      {
        siret: '89126984700028',
        adresse: '',
        codePostal: '',
        commune: 'Trelissac',
        codeInsee: '24557',
      },
    ])
  })

  it('écarte les établissements fermés', () => {
    expect(
      etablissementsDepuisUniteLegale(uniteLegale({ etat_administratif: 'F' })),
    ).toEqual([])
  })

  it('nomme un établissement secondaire sans raison sociale par son enseigne et le nom complet', () => {
    expect(
      etablissementsDepuisUniteLegale(
        uniteLegale(
          { est_siege: false, liste_enseignes: ['ENSEIGNE'] },
          { nom_raison_sociale: null, nom_complet: 'NOM COMPLET' },
        ),
      ),
    ).toMatchObject([{ nom: 'Enseigne · Nom Complet' }])
  })
})
