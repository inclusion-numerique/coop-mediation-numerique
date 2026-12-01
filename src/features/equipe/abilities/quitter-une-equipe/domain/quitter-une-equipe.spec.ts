import { describe, expect, it } from 'vitest'
import {
  AdhesionId,
  type CoordinateurDeLEquipe,
  CoordinateurId,
  Courriel,
  MediateurId,
  NomAffiche,
  UtilisateurId,
} from '../../../domain'
import type { AdhesionActive, AdhesionArchivee } from '../../../domain/adhesion'
import type { Partant } from './prevenance-du-depart'
import { quitterUneEquipe } from './quitter-une-equipe'

const coordinateurId = CoordinateurId('550e8400-e29b-41d4-a716-446655440001')

const mediateurId = MediateurId('550e8400-e29b-41d4-a716-446655440011')

const auteurId = UtilisateurId('550e8400-e29b-41d4-a716-446655440041')

const maintenant = new Date('2026-11-26T09:00:00Z')

const adhesionActive: AdhesionActive = {
  id: AdhesionId('550e8400-e29b-41d4-a716-446655440021'),
  mediateurId,
  coordinateurId,
  depuis: new Date('2026-02-01T09:00:00Z'),
  statut: 'Active',
}

const adhesionArchivee: AdhesionArchivee = {
  id: AdhesionId('550e8400-e29b-41d4-a716-446655440022'),
  mediateurId,
  coordinateurId,
  depuis: new Date('2025-02-01T09:00:00Z'),
  statut: 'Archivee',
  archiveeLe: new Date('2025-06-01T09:00:00Z'),
}

const coordinatrice: CoordinateurDeLEquipe = {
  nom: NomAffiche('Claire Martin'),
  email: Courriel('claire.martin@example.com'),
  telephone: null,
}

const partant: Partant = {
  nom: NomAffiche('Camille Durand'),
  email: Courriel('camille.durand@example.com'),
}

const departDe = (
  coordinateur: CoordinateurDeLEquipe | null,
  lePartant: Partant | null,
) =>
  quitterUneEquipe({
    lireLesAdhesionsDeLaPaire: async () => [adhesionArchivee, adhesionActive],
    enregistrerLeDepart: async () => undefined,
    garderLesTagsDeLEquipe: async () => undefined,
    lireLeCoordinateur: async () => coordinateur,
    lireLePartant: async () => lePartant,
    prevenirDuDepart: async () => undefined,
  })({ mediateurId, coordinateurId, auteurId, maintenant })

const adhesionQuittee: AdhesionArchivee = {
  ...adhesionActive,
  statut: 'Archivee',
  archiveeLe: maintenant,
}

describe('quitter une équipe', () => {
  it('archive l’adhésion active du médiateur qui part et prévient le coordinateur de son nom et de la date du départ', async () => {
    expect(await departDe(coordinatrice, partant)).toEqual({
      success: true,
      data: {
        adhesion: adhesionQuittee,
        auteurId,
        prevenance: {
          coordinateur: Courriel('claire.martin@example.com'),
          partant: NomAffiche('Camille Durand'),
          le: maintenant,
        },
      },
    })
  })

  it.each<{
    cas: string
    coordinateur: CoordinateurDeLEquipe | null
    partant: Partant | null
  }>([
    {
      cas: 'le coordinateur de l’équipe est introuvable',
      coordinateur: null,
      partant,
    },
    {
      cas: 'le partant est introuvable',
      coordinateur: coordinatrice,
      partant: null,
    },
    {
      cas: 'le coordinateur quitte sa propre équipe',
      coordinateur: coordinatrice,
      partant: { nom: coordinatrice.nom, email: coordinatrice.email },
    },
  ])(
    'archive l’adhésion sans prévenir personne quand $cas',
    async ({ coordinateur, partant: lePartant }) => {
      expect(await departDe(coordinateur, lePartant)).toEqual({
        success: true,
        data: { adhesion: adhesionQuittee, auteurId, prevenance: null },
      })
    },
  )

  it('est refusé à qui a déjà quitté l’équipe', async () => {
    const quitter = quitterUneEquipe({
      lireLesAdhesionsDeLaPaire: async () => [adhesionArchivee],
      enregistrerLeDepart: async () => undefined,
      garderLesTagsDeLEquipe: async () => undefined,
      lireLeCoordinateur: async () => coordinatrice,
      lireLePartant: async () => partant,
      prevenirDuDepart: async () => undefined,
    })

    expect(
      await quitter({ mediateurId, coordinateurId, auteurId, maintenant }),
    ).toEqual({ success: false, error: { _tag: 'PasMembre' } })
  })
})
