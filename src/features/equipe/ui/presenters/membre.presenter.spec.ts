import { describe, expect, it } from 'vitest'
import {
  Courriel,
  type LigneEquipe,
  MediateurId,
  Nom,
  Prenom,
  RoleMembre,
  UtilisateurId,
} from '../../domain'
import { nomAffiche } from './membre.presenter'

const membre = (prenom: Prenom | null, nom: Nom | null): LigneEquipe => ({
  email: Courriel('camille@example.com'),
  statut: { type: 'Actif', derniereActivite: new Date('2026-01-02') },
  personne: {
    type: 'Inscrite',
    mediateurId: MediateurId('550e8400-e29b-41d4-a716-446655440062'),
    profil: {
      utilisateurId: UtilisateurId('550e8400-e29b-41d4-a716-446655440061'),
      prenom,
      nom,
      telephone: null,
      role: RoleMembre('MediateurNumerique'),
    },
  },
  structureEmployeuse: { type: 'Inconnue' },
})

describe('nom affiché d’un membre', () => {
  it('assemble le prénom et le nom', () => {
    expect(nomAffiche(membre(Prenom('Camille'), Nom('Martin')))).toBe(
      'Camille Martin',
    )
  })

  it('se contente du nom quand le prénom manque', () => {
    expect(nomAffiche(membre(null, Nom('Martin')))).toBe('Martin')
  })

  it('montre le courriel d’un membre sans prénom ni nom', () => {
    expect(nomAffiche(membre(null, null))).toBe('camille@example.com')
  })

  it('montre le courriel d’une personne sans compte', () => {
    expect(
      nomAffiche({
        email: Courriel('invite@example.com'),
        statut: { type: 'Invitation', envoyeeLe: new Date('2026-01-02') },
        personne: { type: 'SansCompte' },
        structureEmployeuse: { type: 'Inconnue' },
      }),
    ).toBe('invite@example.com')
  })
})
