import { describe, expect, it } from 'vitest'
import {
  type AccompagnementIndividuel,
  type ActiviteConsultee,
  ActiviteId,
  AdresseDuLieu,
  type AtelierCollectif,
  Autonomie,
  aucuneParticipationAnonyme,
  BeneficiaireId,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  EmployeuseId,
  Genre,
  LienAgent,
  LieuActiviteId,
  Materiel,
  MediateurId,
  NiveauDAtelier,
  NomDeFamille,
  NomDeStructure,
  NomDeTag,
  Notes,
  PrecisionDeDemarche,
  Prenom,
  participantsAnonymesDe,
  RdvId,
  StatutDeRendezVous,
  StatutSocial,
  StructureDeRedirection,
  TagId,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TitreDAtelier,
  TrancheDAge,
} from '../../domain'
import {
  detailDeLActivite,
  intituleDuDetail,
} from './detail-de-l-activite.presenter'

const instant = new Date('2026-03-03T10:15:00.000Z')
const suivi = BeneficiaireId('b0000000-0000-4000-8000-000000000001')

const anonymes = participantsAnonymesDe({
  ...aucuneParticipationAnonyme,
  total: Effectif(3),
  dejaAccompagnes: Effectif(1),
  genres: { masculin: Effectif(1), feminin: Effectif(2) },
})

const accompagnementSuivi = (
  modification: Partial<AccompagnementIndividuel> = {},
): ActiviteConsultee => ({
  activite: {
    _tag: 'Individuel',
    id: ActiviteId('a0000000-0000-4000-8000-000000000001'),
    mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
    date: DateDActivite('2026-03-03'),
    duree: DureeEnMinutes(90),
    lieu: {
      _tag: 'Domicile',
      commune: Commune({
        nom: 'Bourges',
        codePostal: '18000',
        codeInsee: '18033',
      }),
    },
    thematiques: {
      mediation: [
        ThematiqueDeMediation('Email'),
        ThematiqueDeMediation('Sante'),
      ],
      demarche: {
        thematiques: [ThematiqueAdministrative('SocialSante')],
        precision: null,
      },
    },
    equipement: { _tag: 'AucunMateriel' },
    tags: [TagId('d0000000-0000-4000-8000-000000000001')],
    notes: Notes('<p>Notes</p>'),
    origine: { _tag: 'RendezVous', rdvId: RdvId(42) },
    employeuse: EmployeuseId(1),
    conseillerNumerique: false,
    creation: instant,
    modification: instant,
    beneficiaire: { _tag: 'Suivi', id: suivi },
    autonomie: null,
    orientation: { _tag: 'NonRenseignee' },
    ...modification,
  },
  affichage: {
    lieu: null,
    suivis: [
      {
        id: suivi,
        prenom: Prenom('Camille'),
        nom: NomDeFamille('Martin'),
        residence: null,
        nombreDActivites: Effectif(1),
      },
    ],
    tags: [
      {
        id: TagId('d0000000-0000-4000-8000-000000000001'),
        nom: NomDeTag('Réseau'),
      },
    ],
    rendezVous: {
      statut: StatutDeRendezVous('Honore'),
      lienAgent: LienAgent('https://rdv.anct.gouv.fr/admin/rdvs/42'),
    },
  },
})

const atelierMixte = (
  modification: Partial<AtelierCollectif> = {},
): ActiviteConsultee => {
  if (!anonymes.success) {
    throw new Error(anonymes.error._tag)
  }
  return {
    activite: {
      _tag: 'Collectif',
      id: ActiviteId('a0000000-0000-4000-8000-000000000002'),
      mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
      date: DateDActivite('2026-03-05'),
      duree: DureeEnMinutes(120),
      lieu: { _tag: 'ADistance', communeDeRattachement: null },
      thematiques: {
        mediation: [ThematiqueDeMediation('Email')],
        demarche: null,
      },
      equipement: { _tag: 'NonRenseigne' },
      tags: [],
      notes: null,
      origine: { _tag: 'Saisie' },
      employeuse: EmployeuseId(1),
      conseillerNumerique: false,
      creation: instant,
      modification: new Date('2026-03-04T08:00:00.000Z'),
      titre: TitreDAtelier('Découvrir sa messagerie'),
      niveau: null,
      participants: { suivis: [suivi], anonymes: anonymes.data },
      ...modification,
    },
    affichage: {
      lieu: null,
      suivis: accompagnementSuivi().affichage.suivis,
      tags: [],
      rendezVous: null,
    },
  }
}

describe('détail d’une activité', () => {
  it('présente un accompagnement d’un bénéficiaire suivi, issu d’un rendez-vous', () => {
    expect(detailDeLActivite(accompagnementSuivi(), 'Europe/Paris')).toEqual({
      id: 'a0000000-0000-4000-8000-000000000001',
      segmentDeType: 'individuel',
      titre: 'Accompagnement individuel',
      jour: expect.any(String),
      duree: '1h30',
      lieu: '18000 Bourges',
      enregistreeLe: '03.03.2026 à 11h15',
      modifieeLe: null,
      beneficiaire: {
        _tag: 'Suivi',
        id: 'b0000000-0000-4000-8000-000000000001',
        nom: 'Camille Martin',
        activites: '1 activité',
      },
      participants: null,
      rendezVous: {
        libelle: 'Honoré',
        severite: 'success',
        lien: 'https://rdv.anct.gouv.fr/admin/rdvs/42',
      },
      rubriques: [
        {
          _tag: 'Liste',
          titre: 'Matériel utilisé',
          elements: ['Pas de matériel'],
        },
        {
          _tag: 'Liste',
          titre: 'Thématiques d’accompagnement',
          elements: expect.arrayContaining([expect.any(String)]),
        },
        { _tag: 'Liste', titre: 'Tag spécifique', elements: ['Réseau'] },
      ],
      demarche: [
        {
          _tag: 'Liste',
          titre: 'Thématique d’accompagnement',
          elements: [expect.any(String)],
        },
      ],
      notes: { titre: 'Notes sur l’accompagnement', html: '<p>Notes</p>' },
    })
  })

  it('présente un bénéficiaire suivi sans prénom par son seul nom', () => {
    const activite = accompagnementSuivi()
    expect(
      detailDeLActivite(
        {
          ...activite,
          affichage: {
            ...activite.affichage,
            suivis: activite.affichage.suivis.map((suivi) => ({
              ...suivi,
              prenom: null,
            })),
          },
        },
        'Europe/Paris',
      ).beneficiaire,
    ).toEqual({
      _tag: 'Suivi',
      id: 'b0000000-0000-4000-8000-000000000001',
      nom: 'Martin',
      activites: '1 activité',
    })
  })

  it('décrit les participants d’un atelier mixte', () => {
    const { titre, participants, lieu, modifieeLe } = detailDeLActivite(
      atelierMixte(),
      'Europe/Paris',
    )
    expect({ titre, participants, lieu, modifieeLe }).toEqual({
      titre: 'Atelier collectif · Découvrir sa messagerie',
      lieu: 'À distance',
      modifieeLe: '04.03.2026 à 09h00',
      participants: {
        titre: '4 participants dont 1 bénéficiaire suivi et 3 anonymes',
        titreDesSuivis: '1 Participant suivi :',
        suivis: [
          { id: 'b0000000-0000-4000-8000-000000000001', nom: 'Camille Martin' },
        ],
        titreDesAnonymes: '3 Participants anonymes :',
        anonymes: [
          '2 nouveaux bénéficiaires, 1 bénéficiaire déjà accompagné',
          '1 homme, 2 femmes',
          '3 × de tranche d’âge non communiqué',
          '3 de statut social non communiqué ou hétérogène',
        ],
      },
    })
  })

  it('nomme en toutes lettres le niveau d’un atelier', () => {
    expect(
      detailDeLActivite(
        atelierMixte({ niveau: NiveauDAtelier('Intermediaire') }),
        'Europe/Paris',
      ).rubriques.at(-1),
    ).toEqual({
      _tag: 'Etoiles',
      titre: 'Niveau de l’atelier',
      etoiles: 2,
      libelle: 'Intermédiaire',
    })
  })

  it('intitule le bouton du détail par le type et le jour de l’activité', () => {
    expect(
      intituleDuDetail({
        titre: 'Accompagnement individuel',
        jour: 'mardi 3 mars 2026',
      }),
    ).toBe('Voir le détail : Accompagnement individuel, mardi 3 mars 2026')
  })

  const LIEU = LieuActiviteId('e0000000-0000-4000-8000-000000000001')

  const auLieuDActivite = (
    lieu: ActiviteConsultee['affichage']['lieu'],
  ): ActiviteConsultee => {
    const activite = accompagnementSuivi()
    return {
      activite: {
        ...activite.activite,
        lieu: { _tag: 'LieuActivite', lieuActiviteId: LIEU },
      },
      affichage: { ...activite.affichage, lieu },
    }
  }

  it.each<[string, ActiviteConsultee['affichage']['lieu'], string]>([
    ['un lieu d’activité inconnu', null, 'Non renseigné'],
    [
      'un lieu d’activité sans localité',
      {
        id: LIEU,
        nom: NomDeStructure('Médiathèque'),
        adresse: null,
        localite: null,
      },
      'Médiathèque',
    ],
    [
      'un lieu d’activité et sa localité',
      {
        id: LIEU,
        nom: NomDeStructure('Médiathèque'),
        adresse: null,
        localite: AdresseDuLieu('18000 Bourges'),
      },
      'Médiathèque · 18000 Bourges',
    ],
  ])('situe %s', (_, lieu, attendu) => {
    expect(detailDeLActivite(auLieuDActivite(lieu), 'Europe/Paris').lieu).toBe(
      attendu,
    )
  })
})

describe('rubriques du détail d’un accompagnement individuel', () => {
  const COMPLET: Partial<AccompagnementIndividuel> = {
    thematiques: {
      mediation: [ThematiqueDeMediation('Email')],
      demarche: {
        thematiques: [
          ThematiqueAdministrative('SocialSante'),
          ThematiqueAdministrative('Logement'),
        ],
        precision: PrecisionDeDemarche('Demande d’APL'),
      },
    },
    equipement: {
      _tag: 'Materiels',
      materiels: [Materiel('Ordinateur'), Materiel('Tablette')],
    },
    autonomie: Autonomie('PartiellementAutonome'),
    orientation: {
      _tag: 'Oriente',
      vers: StructureDeRedirection('Administration'),
    },
  }

  const individuelComplet = (
    modification: Partial<AccompagnementIndividuel> = {},
  ): ActiviteConsultee => {
    const consultee = accompagnementSuivi({ ...COMPLET, ...modification })
    return { ...consultee, affichage: { ...consultee.affichage, tags: [] } }
  }

  it('liste le matériel, les thématiques, l’autonomie et l’orientation', () => {
    expect(
      detailDeLActivite(individuelComplet(), 'Europe/Paris').rubriques,
    ).toEqual([
      {
        _tag: 'Liste',
        titre: 'Matériel utilisé',
        elements: ['Ordinateur', 'Tablette'],
      },
      {
        _tag: 'Liste',
        titre: 'Thématiques d’accompagnement',
        elements: ['E-mail', 'Aide aux démarches administratives'],
      },
      {
        _tag: 'Etoiles',
        titre: 'Niveau d’autonomie du bénéficiaire',
        etoiles: 2,
        libelle: 'Autonome avec guidage en cas de besoin',
      },
      {
        _tag: 'Texte',
        titre: 'Orientation du bénéficiaire',
        texte: 'Administration (mairie, préfecture…)',
      },
    ])
  })

  it('détaille les démarches et leur nom', () => {
    expect(
      detailDeLActivite(individuelComplet(), 'Europe/Paris').demarche,
    ).toEqual([
      {
        _tag: 'Liste',
        titre: 'Thématiques d’accompagnement',
        elements: ['Social - Santé', 'Logement'],
      },
      { _tag: 'Texte', titre: 'Nom de la démarche', texte: 'Demande d’APL' },
    ])
  })

  it('n’a pas de démarche sans aide aux démarches', () => {
    expect(
      detailDeLActivite(
        individuelComplet({
          thematiques: {
            mediation: [ThematiqueDeMediation('Email')],
            demarche: null,
          },
        }),
        'Europe/Paris',
      ).demarche,
    ).toBeNull()
  })

  it('tait l’orientation quand la structure n’est pas précisée', () => {
    expect(
      detailDeLActivite(
        individuelComplet({
          autonomie: null,
          orientation: { _tag: 'Oriente', vers: null },
          equipement: { _tag: 'NonRenseigne' },
        }),
        'Europe/Paris',
      ).rubriques,
    ).toEqual([
      {
        _tag: 'Liste',
        titre: 'Thématiques d’accompagnement',
        elements: ['E-mail', 'Aide aux démarches administratives'],
      },
    ])
  })

  it('nomme au singulier la seule thématique hors démarche', () => {
    expect(
      detailDeLActivite(
        individuelComplet({
          thematiques: {
            mediation: [ThematiqueDeMediation('Email')],
            demarche: null,
          },
          autonomie: null,
          orientation: { _tag: 'NonRenseignee' },
          equipement: { _tag: 'NonRenseigne' },
        }),
        'Europe/Paris',
      ).rubriques,
    ).toEqual([
      {
        _tag: 'Liste',
        titre: 'Thématique d’accompagnement',
        elements: ['E-mail'],
      },
    ])
  })

  it('nomme au pluriel plusieurs tags', () => {
    const consultee = accompagnementSuivi()
    expect(
      detailDeLActivite(
        {
          ...consultee,
          affichage: {
            ...consultee.affichage,
            tags: [
              ...consultee.affichage.tags,
              {
                id: TagId('d0000000-0000-4000-8000-000000000002'),
                nom: NomDeTag('Hiver'),
              },
            ],
          },
        },
        'Europe/Paris',
      ).rubriques.at(-1),
    ).toEqual({
      _tag: 'Liste',
      titre: 'Tags spécifiques',
      elements: ['Réseau', 'Hiver'],
    })
  })

  it('tait une démarche sans thématique administrative et sans nom', () => {
    expect(
      detailDeLActivite(
        individuelComplet({
          thematiques: {
            mediation: [],
            demarche: { thematiques: [], precision: null },
          },
        }),
        'Europe/Paris',
      ).demarche,
    ).toEqual([])
  })

  it('retrouve parmi plusieurs le bénéficiaire suivi et compte ses activités', () => {
    const autre = BeneficiaireId('b0000000-0000-4000-8000-000000000009')
    const consultee = accompagnementSuivi()
    expect(
      detailDeLActivite(
        {
          ...consultee,
          affichage: {
            ...consultee.affichage,
            suivis: [
              {
                id: autre,
                prenom: Prenom('Alex'),
                nom: NomDeFamille('Durand'),
                residence: null,
                nombreDActivites: Effectif(1),
              },
              {
                id: suivi,
                prenom: Prenom('Camille'),
                nom: NomDeFamille('Martin'),
                residence: null,
                nombreDActivites: Effectif(2),
              },
            ],
          },
        },
        'Europe/Paris',
      ).beneficiaire,
    ).toEqual({
      _tag: 'Suivi',
      id: suivi,
      nom: 'Camille Martin',
      activites: '2 activités',
    })
  })

  it('compte zéro activité pour un bénéficiaire suivi qui n’est plus affiché', () => {
    const consultee = accompagnementSuivi()
    expect(
      detailDeLActivite(
        { ...consultee, affichage: { ...consultee.affichage, suivis: [] } },
        'Europe/Paris',
      ).beneficiaire,
    ).toEqual({
      _tag: 'Suivi',
      id: suivi,
      nom: 'Bénéficiaire anonyme',
      activites: '0 activité',
    })
  })

  it('présente le profil et la résidence d’un bénéficiaire anonyme', () => {
    expect(
      detailDeLActivite(
        accompagnementSuivi({
          beneficiaire: {
            _tag: 'Anonyme',
            dejaAccompagne: true,
            profil: {
              genre: Genre('Feminin'),
              trancheDAge: TrancheDAge('SoixanteDixPlus'),
              statutSocial: StatutSocial('Retraite'),
              residence: Commune({
                nom: 'Bourges',
                codePostal: '18000',
                codeInsee: '18033',
              }),
            },
          },
        }),
        'Europe/Paris',
      ).beneficiaire,
    ).toEqual({
      _tag: 'Anonyme',
      infos: [
        'Bénéficiaire déjà accompagné',
        'Femme, 70 ans et plus, Retraité',
        '18000 Bourges',
      ],
    })
  })

  it('présente un nouveau bénéficiaire anonyme sans profil', () => {
    expect(
      detailDeLActivite(
        accompagnementSuivi({
          beneficiaire: {
            _tag: 'Anonyme',
            dejaAccompagne: false,
            profil: {
              genre: Genre('NonCommunique'),
              trancheDAge: TrancheDAge('NonCommunique'),
              statutSocial: StatutSocial('NonCommunique'),
              residence: null,
            },
          },
        }),
        'Europe/Paris',
      ).beneficiaire,
    ).toEqual({ _tag: 'Anonyme', infos: ['Nouveau bénéficiaire'] })
  })
})

describe('participants du détail d’un atelier', () => {
  const anonymesValides = (
    saisie: Parameters<typeof participantsAnonymesDe>[0],
  ): AtelierCollectif['participants']['anonymes'] => {
    const resultat = participantsAnonymesDe(saisie)
    if (!resultat.success) {
      throw new Error(resultat.error._tag)
    }
    return resultat.data
  }

  const atelierDe = (
    suivis: ActiviteConsultee['affichage']['suivis'],
    saisie: Parameters<typeof participantsAnonymesDe>[0],
  ): ActiviteConsultee => {
    const consultee = atelierMixte({
      titre: null,
      notes: Notes('<p>Atelier calme</p>'),
      participants: {
        suivis: suivis.map(({ id }) => id),
        anonymes: anonymesValides(saisie),
      },
    })
    return { ...consultee, affichage: { ...consultee.affichage, suivis } }
  }

  const suivis = accompagnementSuivi().affichage.suivis

  it('décrit un atelier de bénéficiaires suivis seulement', () => {
    expect(
      detailDeLActivite(atelierDe(suivis, aucuneParticipationAnonyme), 'UTC')
        .participants,
    ).toEqual({
      titre: '1 bénéficiaire suivi',
      titreDesSuivis: null,
      suivis: [
        { id: 'b0000000-0000-4000-8000-000000000001', nom: 'Camille Martin' },
      ],
      titreDesAnonymes: null,
      anonymes: [],
    })
  })

  it('décrit la répartition des anonymes d’un atelier sans suivi', () => {
    expect(
      detailDeLActivite(
        atelierDe([], {
          total: Effectif(2),
          dejaAccompagnes: Effectif(0),
          genres: { masculin: Effectif(2), feminin: Effectif(0) },
          tranchesDAge: {
            ...aucuneParticipationAnonyme.tranchesDAge,
            douzeDixHuit: Effectif(1),
            soixanteDixPlus: Effectif(1),
          },
          statutsSociaux: {
            ...aucuneParticipationAnonyme.statutsSociaux,
            scolarise: Effectif(1),
          },
        }),
        'UTC',
      ).participants,
    ).toEqual({
      titre: '2 participants anonymes',
      titreDesSuivis: null,
      suivis: [],
      titreDesAnonymes: null,
      anonymes: [
        '2 nouveaux bénéficiaires, 0 bénéficiaire déjà accompagné',
        '2 hommes',
        '1 × 70 ans et plus, 1 × 12 - 17 ans',
        '1 scolarisé, 1 de statut social non communiqué ou hétérogène',
      ],
    })
  })

  it('intitule un atelier sans titre par son type', () => {
    expect(
      detailDeLActivite(atelierDe(suivis, aucuneParticipationAnonyme), 'UTC')
        .titre,
    ).toBe('Atelier collectif')
  })

  it('range un atelier dans le segment des ateliers', () => {
    expect(
      detailDeLActivite(atelierDe(suivis, aucuneParticipationAnonyme), 'UTC')
        .segmentDeType,
    ).toBe('collectif')
  })

  it('intitule les notes d’un atelier', () => {
    expect(
      detailDeLActivite(atelierDe(suivis, aucuneParticipationAnonyme), 'UTC')
        .notes,
    ).toEqual({ titre: 'Notes sur l’atelier', html: '<p>Atelier calme</p>' })
  })

  it('n’a pas de notes sans notes', () => {
    expect(detailDeLActivite(atelierMixte(), 'UTC').notes).toBeNull()
  })

  const deuxSuivis = [
    ...suivis,
    {
      id: BeneficiaireId('b0000000-0000-4000-8000-000000000002'),
      prenom: Prenom('Alex'),
      nom: NomDeFamille('Durand'),
      residence: null,
      nombreDActivites: Effectif(1),
    },
  ]

  const UN_ANONYME = {
    ...aucuneParticipationAnonyme,
    total: Effectif(1),
    dejaAccompagnes: Effectif(1),
    genres: { masculin: Effectif(1), feminin: Effectif(0) },
  }

  it('intitule au pluriel les suivis et au singulier l’anonyme d’un atelier mixte', () => {
    expect(
      detailDeLActivite(atelierDe(deuxSuivis, UN_ANONYME), 'UTC').participants,
    ).toMatchObject({
      titre: '3 participants dont 2 bénéficiaires suivis et 1 anonyme',
      titreDesSuivis: '2 Participants suivis :',
      titreDesAnonymes: '1 Participant anonyme :',
    })
  })

  it('intitule au pluriel un atelier de plusieurs bénéficiaires suivis', () => {
    expect(
      detailDeLActivite(
        atelierDe(deuxSuivis, aucuneParticipationAnonyme),
        'UTC',
      ).participants?.titre,
    ).toBe('2 bénéficiaires suivis')
  })

  it('intitule au singulier un atelier d’un seul anonyme', () => {
    expect(
      detailDeLActivite(atelierDe([], UN_ANONYME), 'UTC').participants?.titre,
    ).toBe('1 participant anonyme')
  })

  it('décrit des anonymes déjà accompagnés de genre non communiqué', () => {
    expect(
      detailDeLActivite(
        atelierDe([], {
          ...aucuneParticipationAnonyme,
          total: Effectif(3),
          dejaAccompagnes: Effectif(2),
          genres: { masculin: Effectif(0), feminin: Effectif(1) },
        }),
        'UTC',
      ).participants?.anonymes.slice(0, 2),
    ).toEqual([
      '1 nouveau bénéficiaire, 2 bénéficiaires déjà accompagnés',
      '1 femme, 2 de genre non communiqué',
    ])
  })

  it('liste les rubriques d’un atelier sans niveau', () => {
    expect(
      detailDeLActivite(atelierDe(suivis, aucuneParticipationAnonyme), 'UTC')
        .rubriques,
    ).toEqual([
      {
        _tag: 'Liste',
        titre: 'Thématique d’accompagnement',
        elements: ['E-mail'],
      },
    ])
  })
})
