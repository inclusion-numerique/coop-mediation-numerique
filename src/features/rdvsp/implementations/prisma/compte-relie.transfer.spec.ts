import { describe, expect, it } from 'vitest'
import type { LiaisonDuCompte } from '../../domain/compte/compte-relie'
import { RdvAgentId } from '../../domain/identifiants/rdv-agent-id'
import { UtilisateurCoopId } from '../../domain/identifiants/utilisateur-coop-id'
import {
  compteRelieToDomain,
  liaisonFromDomain,
  liaisonToDomain,
} from './compte-relie.transfer'

const administrateurId = UtilisateurCoopId(
  'a1b2c3d4-0000-4000-8000-000000000001',
)

describe('transfer compte relié', () => {
  it.each<{ cas: string; liaison: LiaisonDuCompte }>([
    { cas: 'liaison directe', liaison: { _tag: 'directe' } },
    {
      cas: 'liaison par un usurpateur',
      liaison: { _tag: 'parUsurpateur', usurpateurId: administrateurId },
    },
  ])('aller-retour domaine → Prisma → domaine : $cas', ({ liaison }) => {
    expect(liaisonToDomain(liaisonFromDomain(liaison))).toEqual(liaison)
  })

  it('lit le titulaire, son statut de compte de test et l’usurpateur qui l’a relié', () => {
    expect(
      compteRelieToDomain({
        id: 4242,
        userId: '9c858901-8a57-4791-81fe-4c455b099bc9',
        lieParUsurpateurId: administrateurId,
        user: { isFixture: true },
      }),
    ).toEqual({
      agentId: RdvAgentId(4242),
      titulaire: {
        id: UtilisateurCoopId('9c858901-8a57-4791-81fe-4c455b099bc9'),
        compteDeTest: true,
      },
      liaison: { _tag: 'parUsurpateur', usurpateurId: administrateurId },
    })
  })
})
