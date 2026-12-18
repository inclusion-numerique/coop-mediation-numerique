import { describe, expect, it } from 'vitest'
import {
  champsPartagesDeLUsager,
  modificationDeLUsager,
} from './champs-partages'
import { UsagerId } from './identifiants/usager-id'
import {
  AdresseExterne,
  CodeInseeExterne,
  CodePostalExterne,
  EmailExterne,
  NomDeCommuneExterne,
  NomExterne,
  PrenomExterne,
  TelephoneExterne,
} from './identite'
import type { Usager } from './usager'

const usager: Usager = {
  id: UsagerId(200),
  prenom: PrenomExterne('Jean'),
  nom: NomExterne('Dupont'),
  email: EmailExterne('jean.dupont@example.com'),
  telephone: TelephoneExterne('06 11 11 11 11'),
  telephoneFormate: null,
  creation: null,
  invitationCreee: null,
  invitationAcceptee: null,
  dateNaissance: new Date('1960-05-04T00:00:00.000Z'),
  coordonnees: {
    adresse: AdresseExterne('3 rue des Lilas'),
    complementAdresse: null,
    numeroAllocataire: null,
    caisseAffiliation: null,
    nomNaissance: null,
    commune: {
      codeInsee: CodeInseeExterne('44109'),
      codePostal: CodePostalExterne('44000'),
      nom: NomDeCommuneExterne('Nantes'),
    },
  },
  responsableId: null,
  notifierParEmail: false,
  notifierParSms: false,
}

describe('champs qu’un usager partage avec la fiche bénéficiaire', () => {
  it('rend l’identité, les coordonnées, l’année de naissance et la commune', () => {
    expect(champsPartagesDeLUsager(usager)).toStrictEqual({
      prenom: 'Jean',
      nom: 'Dupont',
      telephone: '06 11 11 11 11',
      email: 'jean.dupont@example.com',
      anneeNaissance: 1960,
      adresse: '3 rue des Lilas',
      commune: { codeInsee: '44109', codePostal: '44000', nom: 'Nantes' },
    })
  })

  it('rend des champs vides pour un usager sans naissance ni commune', () => {
    expect(
      champsPartagesDeLUsager({
        ...usager,
        dateNaissance: null,
        coordonnees: { ...usager.coordonnees, commune: null },
      }),
    ).toMatchObject({ anneeNaissance: null, commune: null })
  })
})

describe('modification d’un usager', () => {
  it('tient pour un proche l’usager rattaché à un responsable', () => {
    expect(
      modificationDeLUsager({
        reference: usager,
        recu: { ...usager, responsableId: UsagerId(199) },
        modifieLe: null,
      }).estUnProche,
    ).toBe(true)
  })

  it('ne tient pas pour un proche l’usager sans responsable', () => {
    expect(
      modificationDeLUsager({
        reference: usager,
        recu: usager,
        modifieLe: null,
      }).estUnProche,
    ).toBe(false)
  })
})
