import { describe, expect, it } from 'vitest'
import {
  type ActiviteDeCoordination,
  ActiviteDeCoordinationId,
  CoordinateurId,
  DateDActivite,
  DureeEnMinutes,
  EchelonTerritorial,
  Effectif,
  Initiative,
  NomDeLActivite,
  NomDeStructure,
  NomDeTag,
  Notes,
  Precision,
  TagId,
  ThematiqueDAnimation,
  TypeDAnimation,
  TypeDEvenement,
  TypeDeStructurePartenaire,
} from '../../../../domain'
import {
  dureeLisible,
  listeDesCoordinations,
} from './liste-des-coordinations.presenter'

const commun = {
  coordinateurId: CoordinateurId('9e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  tags: [],
  notes: null,
  creation: new Date('2026-06-02T08:00:00Z'),
  modification: new Date('2026-06-02T08:00:00Z'),
}

const evenement: ActiviteDeCoordination = {
  ...commun,
  id: ActiviteDeCoordinationId('1e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  date: DateDActivite('2026-06-02'),
  _tag: 'Evenement',
  nom: NomDeLActivite('Forum'),
  typeDEvenement: { _tag: 'Liste', valeur: TypeDEvenement('NecLocal') },
  organisateurs: { valeurs: [], autre: Precision('La médiathèque') },
  echelon: null,
  participants: Effectif(1),
}

const partenariat: ActiviteDeCoordination = {
  ...commun,
  id: ActiviteDeCoordinationId('2e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  date: DateDActivite('2026-06-02'),
  modification: new Date('2026-06-03T08:00:00Z'),
  _tag: 'Partenariat',
  nom: null,
  natures: { valeurs: [], autre: Precision('Mutualisation') },
  structuresPartenaires: [
    {
      nom: NomDeStructure('Mairie'),
      type: { _tag: 'Liste', valeur: TypeDeStructurePartenaire('Commune') },
    },
    {
      nom: NomDeStructure('Collectif'),
      type: { _tag: 'Autre', precision: Precision('Collectif citoyen') },
    },
  ],
  echelon: null,
}

const animation: ActiviteDeCoordination = {
  ...commun,
  id: ActiviteDeCoordinationId('3e7c3a52-4d1b-4f6a-8e9d-2c3b4a5d6e7f'),
  date: DateDActivite('2026-05-28'),
  _tag: 'Animation',
  duree: DureeEnMinutes(90),
  typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
  thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
  initiative: null,
  intervenants: {
    mediateurs: Effectif(1),
    structures: Effectif(0),
    autresActeurs: Effectif(0),
  },
}

const liste = listeDesCoordinations({
  listees: {
    activites: [evenement, partenariat, animation],
    total: Effectif(3),
    pages: Effectif(1),
  },
  filtre: false,
  timezone: 'Europe/Paris',
})

describe('liste des activités de coordination', () => {
  it('regroupe les activités par jour, dans leur ordre', () => {
    expect(liste.titre).toBe('3 activités enregistrées')
    expect(liste.jours.map(({ cle, cartes }) => [cle, cartes.length])).toEqual([
      ['2026-06-02', 2],
      ['2026-05-28', 1],
    ])
  })

  it('présente une carte avec son nom, ses comptes et son objet', () => {
    const carte = liste.jours[0]?.cartes[0]

    expect(carte).toMatchObject({
      titre: 'Évènement · Forum',
      infos: ['1 participant'],
      objets: ['NEC local'],
      enregistreeLe: '02.06.2026 à 10:00',
    })
    expect(carte?.detail.rubriques).toEqual([
      { titre: 'Organisé par', elements: ['La médiathèque'] },
    ])
    expect(carte?.detail.modifieeLe).toBeNull()
  })

  it('détaille les partenaires et la modification', () => {
    const carte = liste.jours[0]?.cartes[1]

    expect(carte?.objets).toEqual(['Mutualisation'])
    expect(carte?.infos).toEqual(['2 partenaires'])
    expect(carte?.detail.duree).toBeNull()
    expect(carte?.detail.modifieeLe).toBe('03.06.2026 à 10h00')
    expect(carte?.detail.rubriques).toEqual([
      {
        titre: 'Partenaires',
        elements: ['Mairie · Commune', 'Collectif · Collectif citoyen'],
      },
    ])
  })

  it('titre l’échelon selon le type de l’activité', () => {
    const avecEchelon = listeDesCoordinations({
      listees: {
        activites: [
          { ...partenariat, echelon: EchelonTerritorial('Departemental') },
        ],
        total: Effectif(1),
        pages: Effectif(1),
      },
      filtre: false,
      timezone: 'Europe/Paris',
    })

    expect(avecEchelon.jours[0]?.cartes[0]?.detail.rubriques).toContainEqual({
      titre: 'Échelon territorial du partenariat',
      elements: ['Départemental'],
    })
  })

  it('annonce une recherche sans résultat', () => {
    expect(
      listeDesCoordinations({
        listees: { activites: [], total: Effectif(0), pages: Effectif(0) },
        filtre: true,
        timezone: 'Europe/Paris',
      }).titre,
    ).toBe('Aucune activité ne correspond à votre recherche')
  })

  it('accorde le titre d’une recherche', () => {
    expect(
      listeDesCoordinations({
        listees: { activites: [], total: Effectif(1), pages: Effectif(1) },
        filtre: true,
        timezone: 'Europe/Paris',
      }).titre,
    ).toBe('1 activité correspond à votre recherche')
  })
})

const carteSeule = (activite: ActiviteDeCoordination) =>
  listeDesCoordinations({
    listees: { activites: [activite], total: Effectif(1), pages: Effectif(1) },
    filtre: false,
    timezone: 'Europe/Paris',
  }).jours[0]?.cartes[0]

const titreDeLaListe = (total: number, filtre: boolean) =>
  listeDesCoordinations({
    listees: { activites: [], total: Effectif(total), pages: Effectif(1) },
    filtre,
    timezone: 'Europe/Paris',
  }).titre

const animationComplete: ActiviteDeCoordination = {
  ...animation,
  _tag: 'Animation',
  duree: DureeEnMinutes(90),
  typeDAnimation: { _tag: 'Liste', valeur: TypeDAnimation('Webinaire') },
  thematiques: { valeurs: [ThematiqueDAnimation('Reseau')], autre: null },
  initiative: Initiative('Initiative'),
  intervenants: {
    mediateurs: Effectif(1),
    structures: Effectif(2),
    autresActeurs: Effectif(3),
  },
  tags: [
    {
      id: TagId('6f1c2a4e-8b3d-4c5e-9f7a-1b2c3d4e5f60'),
      nom: NomDeTag('Été'),
    },
  ],
  notes: Notes('<p>Bilan</p>'),
}

describe('carte d’une activité de coordination', () => {
  it('titre une animation par son type', () => {
    expect(carteSeule(animation)?.titre).toBe('Animation')
  })

  it('titre un évènement sans nom par son type', () => {
    expect(carteSeule({ ...evenement, nom: null })?.titre).toBe('Évènement')
  })

  it('titre un partenariat par son type et son nom', () => {
    expect(
      carteSeule({ ...partenariat, nom: NomDeLActivite('Convention') })?.titre,
    ).toBe('Partenariat · Convention')
  })

  it('accorde les participants au pluriel', () => {
    expect(
      carteSeule({ ...evenement, participants: Effectif(12) })?.infos,
    ).toEqual(['12 participants'])
  })

  it('accorde un seul partenaire au singulier', () => {
    expect(
      carteSeule({
        ...partenariat,
        structuresPartenaires: [
          {
            nom: NomDeStructure('Mairie'),
            type: {
              _tag: 'Liste',
              valeur: TypeDeStructurePartenaire('Commune'),
            },
          },
        ],
      })?.infos,
    ).toEqual(['1 partenaire'])
  })

  it('détaille toutes les rubriques d’une animation', () => {
    expect(carteSeule(animationComplete)?.detail.rubriques).toEqual([
      {
        titre: 'Participants à l’intervention',
        elements: [
          'Médiateur·ice·s numérique·s · 1',
          'Structure·s · 2',
          'Autres acteurs (Réseau d’inclusion numérique) · 3',
        ],
      },
      {
        titre: 'Qui est à l’initiative de cette intervention ?',
        elements: ['Intervention à mon initiative'],
      },
      {
        titre: 'Thématiques d’animation',
        elements: ['Maillage territorial - faire réseau / créer du lien'],
      },
      { titre: 'Tags spécifiques', elements: ['Été'] },
    ])
  })

  it('n’affiche ni intervenant absent ni initiative non renseignée', () => {
    expect(
      carteSeule({
        ...animationComplete,
        initiative: null,
        intervenants: {
          mediateurs: Effectif(0),
          structures: Effectif(0),
          autresActeurs: Effectif(0),
        },
        tags: [],
      })?.detail.rubriques,
    ).toEqual([
      {
        titre: 'Thématiques d’animation',
        elements: ['Maillage territorial - faire réseau / créer du lien'],
      },
    ])
  })

  it('titre l’échelon d’un évènement', () => {
    expect(
      carteSeule({ ...evenement, echelon: EchelonTerritorial('Communal') })
        ?.detail.rubriques,
    ).toContainEqual({
      titre: 'Échelon territorial de l’évènement',
      elements: ['Communal'],
    })
  })

  it('détaille le type, la durée et les notes d’une animation', () => {
    expect(carteSeule(animationComplete)?.detail).toMatchObject({
      segmentDeType: 'animation',
      duree: '1h30',
      notes: { titre: 'Notes sur l’animation', html: '<p>Bilan</p>' },
    })
  })

  it('ne détaille pas de notes absentes', () => {
    expect(carteSeule(animation)?.detail.notes).toBeNull()
  })
})

describe('titre de la liste des coordinations', () => {
  it('accorde plusieurs résultats d’une recherche', () => {
    expect(titreDeLaListe(2, true)).toBe(
      '2 activités correspondent à votre recherche',
    )
  })

  it('accorde une seule activité enregistrée', () => {
    expect(titreDeLaListe(1, false)).toBe('1 activité enregistrée')
  })
})

describe('durée lisible', () => {
  it('écrit les minutes, les heures, ou les deux', () => {
    expect(dureeLisible(DureeEnMinutes(45))).toBe('45min')
    expect(dureeLisible(DureeEnMinutes(120))).toBe('2h')
    expect(dureeLisible(DureeEnMinutes(75))).toBe('1h15')
  })
})
