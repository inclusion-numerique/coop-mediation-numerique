import { describe, expect, it } from 'vitest'
import {
  type AccompagnementIndividuel,
  type ActiviteDeMediation,
  ActiviteId,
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
  IdentifiantCraV1,
  LieuActiviteId,
  Materiel,
  MediateurId,
  NiveauDAtelier,
  Notes,
  PrecisionDeDemarche,
  participantsAnonymesDe,
  RdvId,
  StatutSocial,
  StructureDeRedirection,
  TagId,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TitreDAtelier,
  TrancheDAge,
} from '../../domain'
import {
  type ActiviteDeMediationRow,
  ActiviteIllisible,
  activiteDeMediationFromDomain,
  activiteDeMediationToDomain,
} from './activite-de-mediation.transfer'

const instant = new Date('2026-11-10T09:00:00.000Z')

const nouvelId = (): string => crypto.randomUUID()

const allerRetour = (activite: ActiviteDeMediation): ActiviteDeMediation =>
  activiteDeMediationToDomain(activiteDeMediationFromDomain(activite, nouvelId))

const lyon = Commune({
  nom: 'Lyon',
  codePostal: '69001',
  codeInsee: '69123',
})

const ajaccio = Commune({
  nom: 'Ajaccio',
  codePostal: '20000',
  codeInsee: '2A004',
})

const individuelMinimal: AccompagnementIndividuel = {
  _tag: 'Individuel',
  id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
  mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
  date: DateDActivite('2026-11-10'),
  duree: DureeEnMinutes(45),
  lieu: {
    _tag: 'LieuActivite',
    lieuActiviteId: LieuActiviteId('d0000000-0000-4000-8000-000000000001'),
  },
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
  modification: instant,
  beneficiaire: {
    _tag: 'Suivi',
    id: BeneficiaireId('e0000000-0000-4000-8000-000000000001'),
  },
  autonomie: null,
  orientation: { _tag: 'NonRenseignee' },
}

const individuelComplet: AccompagnementIndividuel = {
  ...individuelMinimal,
  lieu: { _tag: 'Domicile', commune: lyon },
  thematiques: {
    mediation: [
      ThematiqueDeMediation('Email'),
      ThematiqueDeMediation('SecuriteNumerique'),
    ],
    demarche: {
      thematiques: [
        ThematiqueAdministrative('Logement'),
        ThematiqueAdministrative('ArgentImpots'),
        ThematiqueAdministrative('Justice'),
      ],
      precision: PrecisionDeDemarche('Demande d’APL'),
    },
  },
  equipement: {
    _tag: 'Materiels',
    materiels: [
      Materiel('Ordinateur'),
      Materiel('Telephone'),
      Materiel('Tablette'),
      Materiel('Autre'),
    ],
  },
  tags: [
    TagId('f0000000-0000-4000-8000-000000000001'),
    TagId('f0000000-0000-4000-8000-000000000002'),
  ],
  notes: Notes('<p>Prochain rendez-vous dans un mois</p>'),
  origine: { _tag: 'RendezVous', rdvId: RdvId(4242) },
  employeuse: EmployeuseId(17),
  conseillerNumerique: true,
  beneficiaire: {
    _tag: 'Anonyme',
    dejaAccompagne: true,
    profil: {
      genre: Genre('Feminin'),
      trancheDAge: TrancheDAge('SoixanteDixPlus'),
      statutSocial: StatutSocial('Retraite'),
      residence: ajaccio,
    },
  },
  autonomie: Autonomie('PartiellementAutonome'),
  orientation: {
    _tag: 'Oriente',
    vers: StructureDeRedirection('Administration'),
  },
}

const anonymesDe = (
  saisie: Parameters<typeof participantsAnonymesDe>[0],
): AtelierCollectif['participants']['anonymes'] => {
  const resultat = participantsAnonymesDe(saisie)
  if (!resultat.success) {
    throw new Error(resultat.error._tag)
  }
  return resultat.data
}

const {
  beneficiaire: _beneficiaire,
  autonomie: _autonomie,
  orientation: _orientation,
  ...commun
} = individuelMinimal

const atelier: AtelierCollectif = {
  ...commun,
  _tag: 'Collectif',
  titre: TitreDAtelier('Découvrir sa messagerie'),
  niveau: NiveauDAtelier('Debutant'),
  participants: {
    suivis: [
      BeneficiaireId('e0000000-0000-4000-8000-000000000001'),
      BeneficiaireId('e0000000-0000-4000-8000-000000000002'),
    ],
    anonymes: anonymesDe({
      ...aucuneParticipationAnonyme,
      total: Effectif(3),
      dejaAccompagnes: Effectif(1),
      genres: { masculin: Effectif(1), feminin: Effectif(1) },
      tranchesDAge: {
        ...aucuneParticipationAnonyme.tranchesDAge,
        soixanteDixPlus: Effectif(2),
      },
      statutsSociaux: {
        ...aucuneParticipationAnonyme.statutsSociaux,
        retraite: Effectif(3),
      },
    }),
  },
}

describe('transfer de l’activité de médiation', () => {
  it.each<[string, ActiviteDeMediation]>([
    ['un accompagnement individuel minimal', individuelMinimal],
    ['un accompagnement individuel complet', individuelComplet],
    [
      'un accompagnement à un autre endroit',
      { ...individuelMinimal, lieu: { _tag: 'Autre', commune: lyon } },
    ],
    [
      'un accompagnement à distance rattaché à une commune',
      {
        ...individuelMinimal,
        lieu: { _tag: 'ADistance', communeDeRattachement: lyon },
      },
    ],
    [
      'un accompagnement à distance sans commune de rattachement',
      {
        ...individuelMinimal,
        lieu: { _tag: 'ADistance', communeDeRattachement: null },
      },
    ],
    [
      'une personne non orientée',
      { ...individuelMinimal, orientation: { _tag: 'NonOriente' } },
    ],
    [
      'une personne orientée sans structure précisée',
      { ...individuelMinimal, orientation: { _tag: 'Oriente', vers: null } },
    ],
    [
      'une absence de matériel',
      { ...individuelMinimal, equipement: { _tag: 'AucunMateriel' } },
    ],
    [
      'l’aide aux démarches seule',
      {
        ...individuelMinimal,
        thematiques: {
          mediation: [],
          demarche: { thematiques: [], precision: null },
        },
      },
    ],
    [
      'un anonyme sans profil',
      {
        ...individuelMinimal,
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
      },
    ],
    [
      'une activité importée de la V1',
      {
        ...individuelMinimal,
        origine: { _tag: 'ImportV1', identifiant: IdentifiantCraV1('cra-v1') },
      },
    ],
    ['un atelier mixte', atelier],
    [
      'un atelier de bénéficiaires suivis seulement',
      {
        ...atelier,
        titre: null,
        niveau: null,
        participants: {
          ...atelier.participants,
          anonymes: anonymesDe(aucuneParticipationAnonyme),
        },
      },
    ],
    [
      'un atelier d’anonymes seulement',
      { ...atelier, participants: { ...atelier.participants, suivis: [] } },
    ],
    [
      'un atelier d’anonymes de chaque profil',
      {
        ...atelier,
        participants: {
          suivis: [],
          anonymes: anonymesDe({
            total: Effectif(13),
            dejaAccompagnes: Effectif(0),
            genres: { masculin: Effectif(2), feminin: Effectif(3) },
            tranchesDAge: {
              moinsDeDouze: Effectif(1),
              douzeDixHuit: Effectif(1),
              dixHuitVingtQuatre: Effectif(1),
              vingtCinqTrenteNeuf: Effectif(1),
              quaranteCinquanteNeuf: Effectif(1),
              soixanteSoixanteNeuf: Effectif(1),
              soixanteDixPlus: Effectif(1),
            },
            statutsSociaux: {
              scolarise: Effectif(1),
              sansEmploi: Effectif(2),
              enEmploi: Effectif(3),
              retraite: Effectif(4),
            },
          }),
        },
      },
    ],
    [
      'un atelier de 5 000 anonymes',
      {
        ...atelier,
        participants: {
          suivis: [],
          anonymes: anonymesDe({
            ...aucuneParticipationAnonyme,
            total: Effectif(5_000),
          }),
        },
      },
    ],
  ])('relit %s à l’identique', (_, activite) => {
    expect(allerRetour(activite)).toEqual(activite)
  })

  it('stocke « non communiqué » comme une absence', () => {
    const [anonyme] = activiteDeMediationFromDomain(
      {
        ...individuelMinimal,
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
      },
      nouvelId,
    ).accompagnements

    expect(anonyme?.beneficiaire).toMatchObject({
      genre: null,
      trancheAge: null,
      statutSocial: null,
    })
  })

  it('efface les champs d’atelier d’un accompagnement individuel', () => {
    expect(
      activiteDeMediationFromDomain(individuelMinimal, nouvelId),
    ).toMatchObject({ titreAtelier: null, niveau: null })
  })

  it('stocke seulement les thématiques de médiation sans aide aux démarches', () => {
    expect(
      activiteDeMediationFromDomain(individuelMinimal, nouvelId).thematiques,
    ).toEqual(['Email'])
  })

  it('stocke un bénéficiaire suivi sans premier accompagnement', () => {
    expect(
      activiteDeMediationFromDomain(individuelMinimal, nouvelId)
        .accompagnements[0]?.premierAccompagnement,
    ).toBe(false)
  })

  it('nomme l’erreur de lecture', () => {
    expect(new ActiviteIllisible('a', 'b').name).toBe('ActiviteIllisible')
  })

  describe('lecture stricte', () => {
    const ligne = (
      modification: Partial<ActiviteDeMediationRow>,
    ): ActiviteDeMediationRow => ({
      ...activiteDeMediationFromDomain(individuelMinimal, nouvelId),
      ...modification,
    })

    it('lit une chaîne vide comme une absence', () => {
      expect(
        activiteDeMediationToDomain(
          ligne({
            typeLieu: 'ADistance',
            structureId: null,
            lieuCommune: '',
            lieuCodePostal: '',
            lieuCodeInsee: null,
          }),
        ).lieu,
      ).toEqual({ _tag: 'ADistance', communeDeRattachement: null })
    })

    it('lit une chaîne faite d’espaces comme une absence', () => {
      expect(
        activiteDeMediationToDomain(
          ligne({
            typeLieu: 'ADistance',
            structureId: null,
            lieuCommune: '  ',
            lieuCodePostal: ' ',
            lieuCodeInsee: '   ',
          }),
        ).lieu,
      ).toEqual({ _tag: 'ADistance', communeDeRattachement: null })
    })

    it('relit une activité importée de la V1 sans thématique', () => {
      expect(
        activiteDeMediationToDomain(
          ligne({ thematiques: [], v1CraId: 'cra-v1' }),
        ).thematiques,
      ).toEqual({ mediation: [], demarche: null })
    })

    it('compte comme anonyme un ancien bénéficiaire anonymisé qui garde sa commune', () => {
      const ligneDAtelier = activiteDeMediationFromDomain(atelier, nouvelId)
      const relu = activiteDeMediationToDomain({
        ...ligneDAtelier,
        accompagnements: ligneDAtelier.accompagnements.map((accompagnement) =>
          accompagnement.beneficiaire.anonyme
            ? {
                ...accompagnement,
                beneficiaire: {
                  ...accompagnement.beneficiaire,
                  commune: 'Lyon',
                  communeCodePostal: '69001',
                  communeCodeInsee: '69123',
                },
              }
            : accompagnement,
        ),
      })
      expect(
        relu._tag === 'Collectif' && relu.participants.anonymes.total,
      ).toBe(3)
    })

    const residenceLue = (
      commune: Pick<
        ActiviteDeMediationRow['accompagnements'][number]['beneficiaire'],
        'commune' | 'communeCodePostal' | 'communeCodeInsee'
      >,
    ) => {
      const relue = activiteDeMediationToDomain(
        ligne({
          accompagnements: [
            {
              premierAccompagnement: true,
              beneficiaire: {
                id: nouvelId(),
                anonyme: true,
                genre: null,
                trancheAge: null,
                statutSocial: null,
                ...commune,
              },
            },
          ],
        }),
      )
      return relue._tag === 'Individuel' &&
        relue.beneficiaire._tag === 'Anonyme'
        ? relue.beneficiaire.profil.residence
        : undefined
    }

    it('retire les espaces autour du premier code postal', () => {
      expect(
        residenceLue({
          commune: 'Nice',
          communeCodePostal: ' 06100 ,06000',
          communeCodeInsee: '06088',
        }),
      ).toEqual({ nom: 'Nice', codePostal: '06100', codeInsee: '06088' })
    })

    it('garde le premier code postal d’une commune qui en a plusieurs', () => {
      expect(
        residenceLue({
          commune: 'Nice',
          communeCodePostal: '06100,06000,06200,06300',
          communeCodeInsee: '06088',
        }),
      ).toEqual({ nom: 'Nice', codePostal: '06100', codeInsee: '06088' })
    })

    it.each([
      [
        'incomplète',
        { commune: 'Lyon', communeCodePostal: null, communeCodeInsee: '69123' },
      ],
      [
        'mal formée',
        {
          commune: 'Lyon',
          communeCodePostal: '6900',
          communeCodeInsee: '69123',
        },
      ],
    ])('lit une résidence %s comme non renseignée', (_, commune) => {
      expect(residenceLue(commune)).toBeNull()
    })

    it('relit un atelier historique sans participant', () => {
      const atelierVide = activiteDeMediationToDomain({
        ...activiteDeMediationFromDomain(atelier, nouvelId),
        accompagnements: [],
      })
      expect(
        atelierVide._tag === 'Collectif' && atelierVide.participants.suivis,
      ).toEqual([])
    })

    it('lit une note vide en texte riche comme une absence', () => {
      expect(
        activiteDeMediationToDomain(ligne({ notes: '<p></p>' })).notes,
      ).toBeNull()
    })

    const domicile = (
      nom: string | null,
      codePostal: string | null,
      codeInsee: string | null,
    ): Partial<ActiviteDeMediationRow> => ({
      typeLieu: 'Domicile',
      structureId: null,
      lieuCommune: nom,
      lieuCodePostal: codePostal,
      lieuCodeInsee: codeInsee,
    })

    const ligneDAtelier = (
      modification: Partial<ActiviteDeMediationRow>,
    ): ActiviteDeMediationRow => ({
      ...activiteDeMediationFromDomain(atelier, nouvelId),
      ...modification,
    })

    const suivi = {
      premierAccompagnement: false,
      beneficiaire: {
        id: 'e0000000-0000-4000-8000-000000000001',
        anonyme: false,
        genre: null,
        trancheAge: null,
        statutSocial: null,
        commune: null,
        communeCodePostal: null,
        communeCodeInsee: null,
      },
    }

    it.each<[string, ActiviteDeMediationRow, string]>([
      [
        'une commune sans code postal',
        ligne(domicile('Lyon', '', '69123')),
        'commune incomplète',
      ],
      [
        'une commune sans nom',
        ligne(domicile(null, '69001', '69123')),
        'commune incomplète',
      ],
      [
        'une commune sans code INSEE',
        ligne(domicile('Lyon', '69001', null)),
        'commune incomplète',
      ],
      [
        'une commune réduite à son nom',
        ligne(domicile('Lyon', null, null)),
        'commune incomplète',
      ],
      [
        'une commune réduite à son code postal',
        ligne(domicile(null, '69001', null)),
        'commune incomplète',
      ],
      [
        'une commune réduite à son code INSEE',
        ligne(domicile(null, null, '69123')),
        'commune incomplète',
      ],
      [
        'un domicile sans commune',
        ligne(domicile(null, null, null)),
        'commune absente',
      ],
      [
        'un lieu d’activité sans identifiant',
        ligne({ structureId: null }),
        'lieu d’activité absent',
      ],
      [
        'un lieu d’activité avec une commune',
        ligne({
          lieuCommune: 'Lyon',
          lieuCodePostal: '69001',
          lieuCodeInsee: '69123',
        }),
        'commune sur un lieu d’activité',
      ],
      [
        'un domicile rattaché à un lieu d’activité',
        ligne({
          ...domicile('Lyon', '69001', '69123'),
          structureId: 'd0000000-0000-4000-8000-000000000001',
        }),
        'lieu d’activité hors lieu d’activité',
      ],
      [
        'une thématique administrative sans aide aux démarches',
        ligne({ thematiques: ['Logement'] }),
        'démarche sans aide aux démarches',
      ],
      [
        'une précision de démarche sans aide aux démarches',
        ligne({ precisionsDemarche: 'Demande d’APL' }),
        'démarche sans aide aux démarches',
      ],
      [
        'une activité venue d’un rendez-vous et de la V1',
        ligne({ rdvId: 4242, v1CraId: 'cra-v1' }),
        'origine double',
      ],
      [
        'un individuel avec un titre d’atelier',
        ligne({ titreAtelier: 'Atelier' }),
        'champ d’atelier sur un individuel',
      ],
      [
        'un individuel avec un niveau d’atelier',
        ligne({ niveau: 'Debutant' }),
        'champ d’atelier sur un individuel',
      ],
      [
        'une redirection sans orientation',
        ligne({ structureDeRedirection: 'Administration' }),
        'redirection sans orientation',
      ],
      [
        'un matériel en plus de « aucun »',
        ligne({ materiel: ['Aucun', 'Tablette'] }),
        'AucunMaterielAvecMateriel',
      ],
      [
        'un individuel sans bénéficiaire',
        ligne({ accompagnements: [] }),
        'un seul bénéficiaire attendu',
      ],
      [
        'un individuel à deux bénéficiaires',
        ligne({ accompagnements: [suivi, suivi] }),
        'un seul bénéficiaire attendu',
      ],
      [
        'un atelier avec une autonomie',
        ligneDAtelier({ autonomie: 'Autonome' }),
        'champ individuel sur un atelier',
      ],
      [
        'un atelier avec une orientation',
        ligneDAtelier({ orienteVersStructure: false }),
        'champ individuel sur un atelier',
      ],
      [
        'un atelier avec une redirection',
        ligneDAtelier({ structureDeRedirection: 'Administration' }),
        'champ individuel sur un atelier',
      ],
      [
        'un atelier où un bénéficiaire suivi figure deux fois',
        ligneDAtelier({ accompagnements: [suivi, suivi] }),
        'BeneficiaireEnDouble',
      ],
    ])('refuse %s', (_, row, raison) => {
      expect(() => activiteDeMediationToDomain(row)).toThrow(
        `Activité ${row.id} illisible : ${raison}`,
      )
    })

    it('refuse une saisie sans thématique', () => {
      expect(() =>
        activiteDeMediationToDomain(ligne({ thematiques: [] })),
      ).toThrow(ActiviteIllisible)
    })

    it('refuse un code INSEE mal formé', () => {
      expect(() =>
        activiteDeMediationToDomain(
          ligne({
            typeLieu: 'Domicile',
            structureId: null,
            lieuCommune: 'Castellet-lès-Sausses',
            lieuCodePostal: '04320',
            lieuCodeInsee: '4173',
          }),
        ),
      ).toThrow()
    })
  })
})
