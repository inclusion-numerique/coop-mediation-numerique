import { describe, expect, it } from 'vitest'
import { EnregistrerUneActiviteDeCoordinationValidation } from './enregistrer-une-activite-de-coordination.validation'

const ACTIVITE_ID = 'c0000000-0000-4000-8000-000000000001'

const TAG_ID = 'd0000000-0000-4000-8000-000000000002'

const animation = {
  type: 'Animation',
  date: '2026-11-03',
  duree: 60,
  typeAnimation: 'Comite',
  thematiquesAnimation: ['Partage'],
  mediateurs: 2,
}

const evenement = {
  type: 'Evenement',
  date: '2026-11-03',
  participants: 10,
  typeEvenement: 'National',
  organisateurs: ['Commune'],
}

const partenariat = {
  type: 'Partenariat',
  date: '2026-11-03',
  naturePartenariat: ['Subvention'],
  structuresPartenaires: [{ nom: 'Mairie de Lyon', type: 'Commune' }],
}

const saisie = (entree: unknown) =>
  EnregistrerUneActiviteDeCoordinationValidation.parse(entree)

const erreurs = (entree: unknown) => {
  const resultat =
    EnregistrerUneActiviteDeCoordinationValidation.safeParse(entree)
  return resultat.success
    ? []
    : resultat.error.issues.map(({ path, message }) => ({
        champ: path.join('.'),
        message,
      }))
}

describe('validation d’une activité de coordination', () => {
  it('transforme une animation saisie en animation du domaine', () => {
    expect(saisie(animation)).toEqual({
      id: null,
      date: '2026-11-03',
      tags: [],
      notes: null,
      _tag: 'Animation',
      duree: 60,
      typeDAnimation: { _tag: 'Liste', valeur: 'Comite' },
      thematiques: { valeurs: ['Partage'], autre: null },
      initiative: null,
      intervenants: { mediateurs: 2, structures: 0, autresActeurs: 0 },
    })
  })

  it('garde l’identifiant, les tags, les notes et l’initiative d’une animation', () => {
    expect(
      saisie({
        ...animation,
        id: ACTIVITE_ID,
        tags: [TAG_ID],
        notes: '<p>Bilan</p>',
        initiative: 'Demande',
        structures: 1,
        autresActeurs: 3,
      }),
    ).toMatchObject({
      id: ACTIVITE_ID,
      tags: [TAG_ID],
      notes: '<p>Bilan</p>',
      initiative: 'Demande',
      intervenants: { mediateurs: 2, structures: 1, autresActeurs: 3 },
    })
  })

  it('compte zéro médiateur dans une animation qui n’en renseigne pas', () => {
    expect(
      saisie({ ...animation, mediateurs: undefined, structures: 1 }),
    ).toMatchObject({
      intervenants: { mediateurs: 0, structures: 1, autresActeurs: 0 },
    })
  })

  it('accepte un type et une thématique d’animation précisés', () => {
    expect(
      saisie({
        ...animation,
        typeAnimation: 'Autre',
        typeAnimationAutre: 'Café numérique',
        thematiquesAnimation: ['Autre'],
        thematiqueAnimationAutre: 'Veille',
      }),
    ).toMatchObject({
      typeDAnimation: { _tag: 'Autre', precision: 'Café numérique' },
      thematiques: { valeurs: [], autre: 'Veille' },
    })
  })

  it('transforme un événement saisi en événement du domaine', () => {
    expect(
      saisie({
        ...evenement,
        nom: 'Forum',
        echelonTerritorial: 'Regional',
      }),
    ).toEqual({
      id: null,
      date: '2026-11-03',
      tags: [],
      notes: null,
      _tag: 'Evenement',
      nom: 'Forum',
      typeDEvenement: { _tag: 'Liste', valeur: 'National' },
      organisateurs: { valeurs: ['Commune'], autre: null },
      echelon: 'Regional',
      participants: 10,
    })
  })

  it('laisse sans nom ni échelon un événement qui n’en a pas', () => {
    expect(saisie(evenement)).toMatchObject({ nom: null, echelon: null })
  })

  it('transforme un partenariat saisi en partenariat du domaine', () => {
    expect(
      saisie({
        ...partenariat,
        nom: 'Convention',
        echelonTerritorial: 'Communal',
        structuresPartenaires: [
          { nom: 'Mairie de Lyon', type: 'Commune' },
          { nom: 'Club', type: 'Autre', typeAutre: 'Club sportif' },
        ],
      }),
    ).toEqual({
      id: null,
      date: '2026-11-03',
      tags: [],
      notes: null,
      _tag: 'Partenariat',
      nom: 'Convention',
      natures: { valeurs: ['Subvention'], autre: null },
      structuresPartenaires: [
        { nom: 'Mairie de Lyon', type: { _tag: 'Liste', valeur: 'Commune' } },
        { nom: 'Club', type: { _tag: 'Autre', precision: 'Club sportif' } },
      ],
      echelon: 'Communal',
    })
  })

  it('laisse sans nom ni échelon un partenariat qui n’en a pas', () => {
    expect(saisie(partenariat)).toMatchObject({ nom: null, echelon: null })
  })

  it('accepte une nature de partenariat précisée seule', () => {
    expect(
      saisie({
        ...partenariat,
        naturePartenariat: ['Autre'],
        naturePartenariatAutre: 'Mécénat',
      }),
    ).toMatchObject({ natures: { valeurs: [], autre: 'Mécénat' } })
  })

  it.each([
    [
      'un type d’animation « autre » sans précision',
      { ...animation, typeAnimation: 'Autre', typeAnimationAutre: ' ' },
      'typeAnimationAutre',
      'Veuillez préciser le type d’animation',
    ],
    [
      'une animation sans thématique',
      { ...animation, thematiquesAnimation: [] },
      'thematiqueAnimation',
      'Veuillez renseigner au moins une thématique d’animation',
    ],
    [
      'une thématique d’animation « autre » sans précision',
      { ...animation, thematiquesAnimation: ['Partage', 'Autre'] },
      'thematiqueAnimationAutre',
      'Veuillez préciser la thématique d’animation',
    ],
    [
      'une animation sans intervenant',
      { ...animation, mediateurs: 0 },
      'mediateurs',
      'Veuillez renseigner au moins un médiateur, une structure ou un autre acteur',
    ],
    [
      'un nombre d’intervenants décimal',
      { ...animation, mediateurs: 1.5 },
      'mediateurs',
      'Veuillez renseigner un nombre entier',
    ],
    [
      'un nombre d’intervenants négatif',
      { ...animation, mediateurs: -1 },
      'mediateurs',
      'Le nombre doit être positif',
    ],
    [
      'un nombre d’intervenants au-delà d’un million',
      { ...animation, mediateurs: 1_000_001 },
      'mediateurs',
      'Le nombre ne doit pas dépasser 1 000 000',
    ],
    [
      'un type d’événement « autre » sans précision',
      { ...evenement, typeEvenement: 'Autre' },
      'typeEvenementAutre',
      'Veuillez préciser le type d’événement',
    ],
    [
      'un événement sans organisateur',
      { ...evenement, organisateurs: [] },
      'organisateur',
      'Veuillez renseigner au moins un organisateur',
    ],
    [
      'un organisateur « autre » sans précision',
      { ...evenement, organisateurs: ['Autre'] },
      'organisateurAutre',
      'Veuillez préciser l’organisateur',
    ],
    [
      'un partenariat sans nature',
      { ...partenariat, naturePartenariat: [] },
      'naturePartenariat',
      'Veuillez renseigner au moins une nature de partenariat',
    ],
    [
      'une nature de partenariat « autre » sans précision',
      { ...partenariat, naturePartenariat: ['Autre'] },
      'naturePartenariatAutre',
      'Veuillez préciser la nature du partenariat',
    ],
    [
      'un partenariat sans structure partenaire',
      { ...partenariat, structuresPartenaires: [] },
      'structuresPartenaires',
      'Au moins une structure partenaire est requise',
    ],
  ])('signale %s', (_, entree, champ, message) => {
    expect(erreurs(entree)).toEqual([{ champ, message }])
  })

  it('signale le nom manquant d’une structure partenaire à son rang', () => {
    expect(
      erreurs({
        ...partenariat,
        structuresPartenaires: [
          { nom: 'Mairie de Lyon', type: 'Commune' },
          { nom: ' ', type: 'Commune' },
        ],
      }),
    ).toEqual([
      {
        champ: 'structuresPartenaires.1.nom',
        message: 'Veuillez renseigner le nom de la structure partenaire',
      },
    ])
  })

  it('signale le type « autre » sans précision d’une structure partenaire à son rang', () => {
    expect(
      erreurs({
        ...partenariat,
        structuresPartenaires: [
          { nom: 'Mairie de Lyon', type: 'Commune' },
          { nom: 'Club', type: 'Autre' },
        ],
      }),
    ).toEqual([
      {
        champ: 'structuresPartenaires.1.typeAutre',
        message: 'Veuillez préciser le type de structure',
      },
    ])
  })

  it('signale ensemble les erreurs de plusieurs champs d’une animation', () => {
    expect(
      erreurs({
        ...animation,
        typeAnimation: 'Autre',
        thematiquesAnimation: [],
        mediateurs: 0,
      }).map(({ champ }) => champ),
    ).toEqual(['typeAnimationAutre', 'thematiqueAnimation', 'mediateurs'])
  })

  it('signale un événement en double erreur de type et d’organisateur', () => {
    expect(
      erreurs({
        ...evenement,
        typeEvenement: 'Autre',
        organisateurs: [],
      }).map(({ champ }) => champ),
    ).toEqual(['typeEvenementAutre', 'organisateur'])
  })

  it('signale une erreur de saisie propre à la coordination', () => {
    expect(
      EnregistrerUneActiviteDeCoordinationValidation.safeParse({
        ...animation,
        thematiquesAnimation: [],
      }).error?.issues[0]?.code,
    ).toBe('custom')
  })

  it('signale un partenariat dont aucune structure partenaire n’est valide', () => {
    expect(
      erreurs({
        ...partenariat,
        structuresPartenaires: [{ nom: 'Club', type: 'Autre' }],
      }).map(({ champ }) => champ),
    ).toEqual(['structuresPartenaires.0.typeAutre', 'structuresPartenaires'])
  })
})
