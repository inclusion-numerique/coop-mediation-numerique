import { describe, expect, it } from 'vitest'
import { AdresseEmployeuse } from '../../../../domain/adresse-employeuse'
import { ContactReferent } from '../../../../domain/contact-referent'
import { DenominationEmployeuse } from '../../../../domain/denomination-employeuse'
import type { Employeuse } from '../../../../domain/employeuse'
import { EmployeuseId } from '../../../../domain/employeuse-id'
import { UtilisateurId } from '../../../../domain/utilisateur-id'
import { CourrielDeLaPersonne } from '../../domain/courriel-de-la-personne'
import type { PersonneEmployee } from '../../domain/employeuse-consultee'
import { NomDeLaPersonne } from '../../domain/nom-de-la-personne'
import { employeuseConsulteeAffichage } from './employeuse-consultee.presenter'

const sansRien: Employeuse = {
  id: EmployeuseId(7),
  denomination: null,
  denominationSirene: null,
  siret: null,
  rna: null,
  adresse: null,
  contactReferent: ContactReferent(null),
  creation: null,
  modification: null,
  suppression: null,
}

const adresse = (voie: string | null) =>
  AdresseEmployeuse({
    voie,
    codePostal: '26220',
    codeInsee: '26114',
    commune: 'Dieulefit',
  })

const personne = (
  noms: Pick<PersonneEmployee, 'prenom' | 'nom' | 'nomComplet'>,
): PersonneEmployee => ({
  utilisateurId: UtilisateurId('0927f824-b84d-4840-ae2e-e4a96a7a519b'),
  courriel: CourrielDeLaPersonne('camille.martin@example.fr'),
  ...noms,
})

const libelles = (personnesEmployees: readonly PersonneEmployee[]) =>
  employeuseConsulteeAffichage({
    employeuse: sansRien,
    personnesEmployees,
  }).personnesEmployees.map(({ libelle }) => libelle)

describe('affichage d’une employeuse consultée', () => {
  it('donne la dénomination Sirene, l’adresse sur une ligne et le référent', () => {
    expect(
      employeuseConsulteeAffichage({
        employeuse: {
          ...sansRien,
          denomination: DenominationEmployeuse('Centre social'),
          denominationSirene: DenominationEmployeuse(
            'ASSOCIATION CENTRE SOCIAL',
          ),
          adresse: adresse('Rue du Bourg'),
          contactReferent: ContactReferent({ nom: 'Martin' }),
        },
        personnesEmployees: [],
      }),
    ).toEqual({
      nom: 'Centre social',
      denominationSirene: 'ASSOCIATION CENTRE SOCIAL',
      siret: null,
      rna: null,
      adresse: 'Rue du Bourg, 26220 Dieulefit',
      codeInsee: '26114',
      aUnReferent: true,
      nomReferent: 'Martin',
      courrielReferent: null,
      telephoneReferent: null,
      personnesEmployees: [],
    })
  })

  it('n’ouvre pas l’adresse sur une virgule quand la voie manque', () => {
    expect(
      employeuseConsulteeAffichage({
        employeuse: { ...sansRien, adresse: adresse(null) },
        personnesEmployees: [],
      }).adresse,
    ).toBe('26220 Dieulefit')
  })

  it('laisse le nom vide et l’adresse absente quand l’employeuse n’en a pas', () => {
    expect(
      employeuseConsulteeAffichage({
        employeuse: sansRien,
        personnesEmployees: [],
      }),
    ).toMatchObject({ nom: '', adresse: null })
  })

  it('présente chaque personne employée par son identifiant et son courriel', () => {
    expect(
      employeuseConsulteeAffichage({
        employeuse: sansRien,
        personnesEmployees: [
          personne({
            prenom: NomDeLaPersonne('Camille'),
            nom: NomDeLaPersonne('Martin'),
            nomComplet: null,
          }),
        ],
      }).personnesEmployees,
    ).toEqual([
      {
        id: '0927f824-b84d-4840-ae2e-e4a96a7a519b',
        libelle: 'Camille Martin',
        courriel: 'camille.martin@example.fr',
      },
    ])
  })

  it('nomme une personne par son prénom, son nom, son nom complet ou à défaut son courriel', () => {
    expect(
      libelles([
        personne({
          prenom: NomDeLaPersonne('Camille'),
          nom: null,
          nomComplet: null,
        }),
        personne({
          prenom: null,
          nom: NomDeLaPersonne('Martin'),
          nomComplet: null,
        }),
        personne({
          prenom: null,
          nom: null,
          nomComplet: NomDeLaPersonne('Dominique Petit'),
        }),
        personne({ prenom: null, nom: null, nomComplet: null }),
      ]),
    ).toEqual([
      'Camille',
      'Martin',
      'Dominique Petit',
      'camille.martin@example.fr',
    ])
  })
})
