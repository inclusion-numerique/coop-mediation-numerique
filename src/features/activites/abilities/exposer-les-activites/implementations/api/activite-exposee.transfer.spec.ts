import { describe, expect, it } from 'vitest'
import {
  ActiviteId,
  LieuActiviteId,
  MediateurId,
  UtilisateurId,
} from '../../../../domain'
import type { ActiviteExposee } from '../../domain'
import {
  activiteExposee,
  beneficiairesComptes,
} from './activite-exposee.transfer'

const atelier: ActiviteExposee = {
  id: ActiviteId('b0000000-0000-4000-8000-000000000001'),
  type: 'Collectif',
  suppression: new Date('2026-03-12T08:00:00.000Z'),
  modification: new Date('2026-03-11T08:00:00.000Z'),
  creation: new Date('2026-03-10T08:00:00.000Z'),
  date: new Date('2026-03-09T00:00:00.000Z'),
  duree: 90,
  structureId: LieuActiviteId('d0000000-0000-4000-8000-000000000001'),
  lieuCodePostal: null,
  lieuCommune: null,
  lieuCodeInsee: null,
  mediateurId: MediateurId('c0000000-0000-4000-8000-000000000001'),
  typeLieu: 'LieuActivite',
  mediateur: { userId: UtilisateurId('a0000000-0000-4000-8000-000000000001') },
  autonomie: null,
  structureDeRedirection: null,
  materiel: ['Ordinateur', 'Tablette'],
  thematiques: [
    'SecuriteNumerique',
    'AideAuxDemarchesAdministratives',
    'Logement',
  ],
  orienteVersStructure: null,
  precisionsDemarche: 'Demande d’APL',
  titreAtelier: 'Découvrir sa messagerie',
  niveau: 'Avance',
  accompagnementsCount: 1,
  tags: [{ tag: { nom: 'Été' } }, { tag: { nom: 'Hiver' } }],
  accompagnements: [
    {
      beneficiaire: { genre: 'Masculin', trancheAge: null, statutSocial: null },
    },
  ],
}

describe('activité exposée', () => {
  it('expose un atelier avec les valeurs de l’API', () => {
    expect(activiteExposee(atelier)).toEqual({
      type: 'collectif',
      mediateur_id: 'c0000000-0000-4000-8000-000000000001',
      user_id: 'a0000000-0000-4000-8000-000000000001',
      date: '2026-03-09',
      duree: 90,
      structure_id: 'd0000000-0000-4000-8000-000000000001',
      lieu_code_postal: null,
      lieu_commune: null,
      lieu_code_insee: null,
      creation: '2026-03-10T08:00:00.000Z',
      modification: '2026-03-11T08:00:00.000Z',
      suppression: '2026-03-12T08:00:00.000Z',
      type_lieu: 'lieu_activite',
      autonomie: null,
      structure_de_redirection: null,
      thematiques: [
        'securite_numerique',
        'aide_aux_demarches_administratives',
        'logement',
      ],
      tags: ['Été', 'Hiver'],
      materiel: ['ordinateur', 'tablette'],
      oriente_vers_structure: null,
      precisions_demarche: 'Demande d’APL',
      titre_atelier: 'Découvrir sa messagerie',
      niveau_atelier: 'avance',
      accompagnements: 1,
      beneficiaires: beneficiairesComptes(atelier.accompagnements),
    })
  })

  it('expose un accompagnement individuel orienté, non supprimé', () => {
    expect(
      activiteExposee({
        ...atelier,
        type: 'Individuel',
        suppression: null,
        typeLieu: 'Domicile',
        structureId: null,
        lieuCodePostal: '69001',
        lieuCommune: 'Lyon',
        lieuCodeInsee: '69123',
        autonomie: 'PartiellementAutonome',
        structureDeRedirection: 'Administration',
        orienteVersStructure: true,
        titreAtelier: null,
        niveau: null,
      }),
    ).toMatchObject({
      type: 'individuel',
      suppression: null,
      type_lieu: 'domicile',
      structure_id: null,
      lieu_code_postal: '69001',
      lieu_commune: 'Lyon',
      lieu_code_insee: '69123',
      autonomie: 'partiellement_autonome',
      structure_de_redirection: 'administration',
      oriente_vers_structure: true,
      titre_atelier: null,
      niveau_atelier: null,
    })
  })
})

describe('beneficiairesComptes', () => {
  it('rend des compteurs à zéro sans accompagnement', () => {
    expect(beneficiairesComptes([])).toEqual({
      total: 0,
      genres: { masculin: 0, feminin: 0, non_communique: 0 },
      tranches_age: {
        moins_de_douze: 0,
        douze_dix_huit: 0,
        dix_huit_vingt_quatre: 0,
        vingt_cinq_trente_neuf: 0,
        quarante_cinquante_neuf: 0,
        soixante_soixante_neuf: 0,
        soixante_dix_plus: 0,
        non_communique: 0,
      },
      statuts: {
        scolarise: 0,
        sans_emploi: 0,
        en_emploi: 0,
        retraite: 0,
        non_communique: 0,
      },
    })
  })

  it('compte chaque bénéficiaire, une valeur absente comptant pour non communiqué', () => {
    const compte = beneficiairesComptes([
      {
        beneficiaire: {
          genre: 'Feminin',
          trancheAge: 'DouzeDixHuit',
          statutSocial: 'Scolarise',
        },
      },
      {
        beneficiaire: {
          genre: 'Feminin',
          trancheAge: null,
          statutSocial: 'NonCommunique',
        },
      },
      {
        beneficiaire: { genre: null, trancheAge: null, statutSocial: null },
      },
    ])

    expect(compte.total).toBe(3)
    expect(compte.genres).toEqual({
      masculin: 0,
      feminin: 2,
      non_communique: 1,
    })
    expect(compte.tranches_age.douze_dix_huit).toBe(1)
    expect(compte.tranches_age.non_communique).toBe(2)
    expect(compte.statuts).toEqual({
      scolarise: 1,
      sans_emploi: 0,
      en_emploi: 0,
      retraite: 0,
      non_communique: 2,
    })
  })
})
