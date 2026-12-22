import { describe, expect, it } from 'vitest'
import {
  type ActiviteConsultee,
  ActiviteId,
  aucuneParticipationAnonyme,
  BeneficiaireId,
  Commune,
  DateDActivite,
  DureeEnMinutes,
  Effectif,
  EmployeuseId,
  Genre,
  LienAgent,
  MediateurId,
  NomDeFamille,
  NomDeTag,
  Notes,
  Prenom,
  participantsAnonymesDe,
  RdvId,
  StatutDeRendezVous,
  StatutSocial,
  TagId,
  ThematiqueAdministrative,
  ThematiqueDeMediation,
  TitreDAtelier,
  TrancheDAge,
} from '../../domain'
import { carteDActivite, nomDuBeneficiaire } from './carte-d-activite.presenter'

const instant = new Date('2026-03-03T10:15:00.000Z')
const suivi = BeneficiaireId('b0000000-0000-4000-8000-000000000001')

const anonymes = participantsAnonymesDe({
  ...aucuneParticipationAnonyme,
  total: Effectif(3),
  dejaAccompagnes: Effectif(1),
  genres: { masculin: Effectif(1), feminin: Effectif(2) },
})

const accompagnementSuivi = (): ActiviteConsultee => ({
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

const atelierMixte = (): ActiviteConsultee => {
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
    },
    affichage: {
      lieu: null,
      suivis: accompagnementSuivi().affichage.suivis,
      tags: [],
      rendezVous: null,
    },
  }
}

describe('carte d’une activité', () => {
  it('montre deux thématiques, le reste en nombre, et le bénéficiaire suivi', () => {
    const carte = carteDActivite(accompagnementSuivi(), 'Europe/Paris')
    expect({
      thematiques: carte.thematiques.length,
      autres: carte.autresThematiques,
      personnes: carte.personnes,
      rdv: carte.issueDUnRendezVous,
    }).toEqual({
      thematiques: 2,
      autres: 2,
      personnes: { _tag: 'Beneficiaire', nom: 'Camille Martin' },
      rdv: true,
    })
  })

  it('compte les participants d’un atelier, suivis et anonymes', () => {
    const carte = carteDActivite(atelierMixte(), 'Europe/Paris')
    expect([carte.titreDAtelier, carte.personnes]).toEqual([
      'Découvrir sa messagerie',
      { _tag: 'Participants', texte: '4 participants' },
    ])
  })

  const suiviInconnu = BeneficiaireId('b0000000-0000-4000-8000-000000000002')

  const individuelDe = (
    beneficiaire: Extract<
      ActiviteConsultee['activite'],
      { _tag: 'Individuel' }
    >['beneficiaire'],
    suivis: ActiviteConsultee['affichage']['suivis'],
  ): ActiviteConsultee => {
    const { activite, affichage } = accompagnementSuivi()
    return activite._tag === 'Individuel'
      ? {
          activite: { ...activite, beneficiaire },
          affichage: { ...affichage, suivis },
        }
      : { activite, affichage }
  }

  const camille = accompagnementSuivi().affichage.suivis

  const atelierDUnSeulSuivi = (): ActiviteConsultee => {
    const { activite, affichage } = atelierMixte()
    const sansAnonyme = participantsAnonymesDe(aucuneParticipationAnonyme)
    if (activite._tag !== 'Collectif' || !sansAnonyme.success) {
      throw new Error('atelier attendu')
    }
    return {
      activite: {
        ...activite,
        participants: { suivis: [suivi], anonymes: sansAnonyme.data },
      },
      affichage,
    }
  }

  it('nomme toutes les thématiques affichées', () => {
    expect(
      carteDActivite(accompagnementSuivi(), 'Europe/Paris').thematiques,
    ).toEqual(['E-mail', 'Santé'])
  })

  it('n’ajoute pas l’aide aux démarches sans démarche', () => {
    expect(carteDActivite(atelierMixte(), 'Europe/Paris')).toMatchObject({
      thematiques: ['E-mail'],
      autresThematiques: 0,
    })
  })

  it('n’a pas de titre d’atelier pour un accompagnement individuel', () => {
    expect(
      carteDActivite(accompagnementSuivi(), 'Europe/Paris').titreDAtelier,
    ).toBeNull()
  })

  it('ne marque pas issue d’un rendez-vous une activité saisie', () => {
    expect(
      carteDActivite(atelierMixte(), 'Europe/Paris').issueDUnRendezVous,
    ).toBe(false)
  })

  it('accorde un seul participant au singulier', () => {
    expect(
      carteDActivite(atelierDUnSeulSuivi(), 'Europe/Paris').personnes,
    ).toEqual({ _tag: 'Participants', texte: '1 participant' })
  })

  it('nomme anonyme un bénéficiaire anonyme', () => {
    expect(
      nomDuBeneficiaire(
        individuelDe(
          {
            _tag: 'Anonyme',
            dejaAccompagne: false,
            profil: {
              genre: Genre('NonCommunique'),
              trancheDAge: TrancheDAge('NonCommunique'),
              statutSocial: StatutSocial('NonCommunique'),
              residence: null,
            },
          },
          camille,
        ),
      ),
    ).toBe('Bénéficiaire anonyme')
  })

  it('nomme anonyme un bénéficiaire suivi qui n’est plus affiché', () => {
    expect(
      nomDuBeneficiaire(individuelDe({ _tag: 'Suivi', id: suiviInconnu }, [])),
    ).toBe('Bénéficiaire anonyme')
  })

  it('nomme le bénéficiaire suivi parmi plusieurs', () => {
    expect(
      nomDuBeneficiaire(
        individuelDe({ _tag: 'Suivi', id: suiviInconnu }, [
          ...camille,
          {
            id: suiviInconnu,
            prenom: Prenom('Alex'),
            nom: null,
            residence: null,
            nombreDActivites: Effectif(2),
          },
        ]),
      ),
    ).toBe('Alex')
  })

  it('nomme anonyme un atelier', () => {
    expect(nomDuBeneficiaire(atelierMixte())).toBe('Bénéficiaire anonyme')
  })
})
