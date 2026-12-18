import { describe, expect, it } from 'vitest'
import type { LigneEquipeRow } from './ligne-equipe.sql'
import { toLigneEquipe } from './ligne-equipe.transfer'

const depuis = new Date('2026-01-01T09:00:00Z')

const invitationSansCompte: LigneEquipeRow = {
  statut: 'Invitation',
  email: 'invite@example.com',
  mediateur_id: null,
  user_id: null,
  first_name: null,
  last_name: null,
  name: null,
  phone: null,
  is_conseiller_numerique: false,
  depuis,
  archivee_le: null,
  supprime_le: null,
  derniere_activite: null,
  structure_employeuse: null,
  structure_employeuse_adresse: '',
  structure_employeuse_commune: null,
  structure_employeuse_code_postal: null,
  structure_employeuse_code_insee: null,
}

const ancienMembreComplet: LigneEquipeRow = {
  statut: 'AncienMembre',
  email: 'ancien@example.com',
  mediateur_id: '550e8400-e29b-41d4-a716-446655440051',
  user_id: '550e8400-e29b-41d4-a716-446655440052',
  first_name: 'Camille',
  last_name: 'Martin',
  name: 'Camille Martin',
  phone: '+33102030405',
  is_conseiller_numerique: true,
  depuis,
  archivee_le: new Date('2026-05-01T09:00:00Z'),
  supprime_le: null,
  derniere_activite: new Date('2026-04-01T09:00:00Z'),
  structure_employeuse: 'Médiathèque',
  structure_employeuse_adresse: '1 rue de la Paix',
  structure_employeuse_commune: 'Lyon',
  structure_employeuse_code_postal: '69001',
  structure_employeuse_code_insee: '69381',
}

describe('lecture d’une ligne de l’équipe', () => {
  it('une invitation sans compte, sans structure connue', () => {
    expect(toLigneEquipe(invitationSansCompte)).toEqual({
      email: 'invite@example.com',
      statut: { type: 'Invitation', envoyeeLe: depuis },
      personne: { type: 'SansCompte' },
      structureEmployeuse: { type: 'Inconnue' },
    })
  })

  it('un ancien membre au profil complet', () => {
    expect(toLigneEquipe(ancienMembreComplet)).toEqual({
      email: 'ancien@example.com',
      statut: {
        type: 'AncienMembre',
        depuis,
        jusquA: new Date('2026-05-01T09:00:00Z'),
      },
      personne: {
        type: 'Inscrite',
        mediateurId: '550e8400-e29b-41d4-a716-446655440051',
        profil: {
          utilisateurId: '550e8400-e29b-41d4-a716-446655440052',
          prenom: 'Camille',
          nom: 'Martin',
          telephone: '+33102030405',
          role: 'ConseillerNumerique',
        },
      },
      structureEmployeuse: {
        type: 'Connue',
        nom: 'Médiathèque',
        adresse: {
          type: 'Connue',
          voie: '1 rue de la Paix',
          commune: 'Lyon',
          codePostal: '69001',
          codeInsee: '69381',
        },
      },
    })
  })

  it('un membre inactif qui n’a jamais saisi d’activité', () => {
    expect(
      toLigneEquipe({
        ...ancienMembreComplet,
        statut: 'Inactif',
        derniere_activite: null,
      })?.statut,
    ).toEqual({ type: 'Inactif', derniereActivite: { type: 'Aucune' } })
  })

  it('ramène le téléphone au format E.164', () => {
    const ligne = toLigneEquipe({
      ...ancienMembreComplet,
      phone: '01 02 03 04 05',
    })

    expect(
      ligne?.personne.type === 'Inscrite' && ligne.personne.profil.telephone,
    ).toBe('+33102030405')
  })

  it('tient pour absents un téléphone et un prénom non renseignés', () => {
    const ligne = toLigneEquipe({
      ...ancienMembreComplet,
      phone: null,
      first_name: null,
    })

    expect(
      ligne?.personne.type === 'Inscrite' && ligne.personne.profil,
    ).toMatchObject({ prenom: null, telephone: null })
  })

  it.each<[string, Partial<LigneEquipeRow>]>([
    ['un téléphone inexploitable', { phone: 'inconnu' }],
    ['un prénom vide', { first_name: '  ' }],
    ['un nom vide', { last_name: '  ' }],
  ])('refuse une ligne dont le profil porte %s', (_, invalide) => {
    expect(() =>
      toLigneEquipe({ ...ancienMembreComplet, ...invalide }),
    ).toThrow()
  })

  it('connaît une structure sans nom par sa seule adresse', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, structure_employeuse: ' ' })
        ?.structureEmployeuse,
    ).toEqual(expect.objectContaining({ type: 'Connue', nom: null }))
  })

  it('ignore une localisation incomplète', () => {
    expect(
      toLigneEquipe({
        ...ancienMembreComplet,
        structure_employeuse_code_insee: null,
      })?.structureEmployeuse,
    ).toEqual({
      type: 'Connue',
      nom: 'Médiathèque',
      adresse: { type: 'Inconnue' },
    })
  })

  it('refuse une ligne dont l’email est inexploitable', () => {
    expect(() =>
      toLigneEquipe({ ...invitationSansCompte, email: 'pas-un-email' }),
    ).toThrow()
  })

  it('refuse un statut inconnu', () => {
    expect(() =>
      toLigneEquipe({ ...invitationSansCompte, statut: 'Autre' }),
    ).toThrow()
  })

  it('refuse un identifiant de médiateur illisible', () => {
    expect(() =>
      toLigneEquipe({ ...ancienMembreComplet, mediateur_id: 'illisible' }),
    ).toThrow()
  })

  it('un profil supprimé l’est depuis sa date de suppression', () => {
    expect(
      toLigneEquipe({
        ...ancienMembreComplet,
        statut: 'ProfilSupprime',
        supprime_le: new Date('2026-05-02T09:00:00Z'),
      }).statut,
    ).toEqual({ type: 'ProfilSupprime', le: new Date('2026-05-02T09:00:00Z') })
  })

  it('un profil supprimé sans date de suppression l’est depuis son entrée', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, statut: 'ProfilSupprime' })
        .statut,
    ).toEqual({ type: 'ProfilSupprime', le: depuis })
  })

  it('un ancien membre sans date d’archivage l’est jusqu’à son entrée', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, archivee_le: null }).statut,
    ).toEqual({ type: 'AncienMembre', depuis, jusquA: depuis })
  })

  it('un membre actif garde la date de sa dernière activité', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, statut: 'Actif' }).statut,
    ).toEqual({
      type: 'Actif',
      derniereActivite: new Date('2026-04-01T09:00:00Z'),
    })
  })

  it('un membre actif sans activité est inactif', () => {
    expect(
      toLigneEquipe({
        ...ancienMembreComplet,
        statut: 'Actif',
        derniere_activite: null,
      }).statut,
    ).toEqual({ type: 'Inactif', derniereActivite: { type: 'Aucune' } })
  })

  it('un membre inactif garde la date de sa dernière activité', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, statut: 'Inactif' }).statut,
    ).toEqual({
      type: 'Inactif',
      derniereActivite: {
        type: 'Le',
        date: new Date('2026-04-01T09:00:00Z'),
      },
    })
  })

  it('une personne sans médiateur n’a pas de compte dans l’équipe', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, mediateur_id: null }).personne,
    ).toEqual({ type: 'SansCompte' })
  })

  it('une personne sans utilisateur n’a pas de compte dans l’équipe', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, user_id: null }).personne,
    ).toEqual({ type: 'SansCompte' })
  })

  it('un membre qui n’est pas conseiller numérique est médiateur numérique', () => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, is_conseiller_numerique: false })
        .personne,
    ).toEqual(
      expect.objectContaining({
        profil: expect.objectContaining({ role: 'MediateurNumerique' }),
      }),
    )
  })

  it.each<[string, Partial<LigneEquipeRow>]>([
    ['sans commune', { structure_employeuse_commune: null }],
    ['sans code postal', { structure_employeuse_code_postal: null }],
  ])('ignore une localisation %s', (_, incomplete) => {
    expect(
      toLigneEquipe({ ...ancienMembreComplet, ...incomplete })
        .structureEmployeuse,
    ).toEqual({
      type: 'Connue',
      nom: 'Médiathèque',
      adresse: { type: 'Inconnue' },
    })
  })
})
