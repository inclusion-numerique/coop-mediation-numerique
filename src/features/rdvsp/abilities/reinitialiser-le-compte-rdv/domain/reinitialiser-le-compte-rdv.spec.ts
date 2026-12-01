import { describe, expect, it } from 'vitest'
import { success } from '@/libraries/result'
import type { CompteRelie } from '../../../domain/compte/compte-relie'
import { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { ReinitialiserLeCompteRdvPorts } from './ports'
import { reinitialiserLeCompteRdv } from './reinitialiser-le-compte-rdv'

const compteDeTestId = UtilisateurCoopId('d10844c6-b6de-402a-a68d-f8328b1d1b0c')
const administrateurId = UtilisateurCoopId(
  'a1b2c3d4-0000-4000-8000-000000000001',
)
const agentId = RdvAgentId(4242)

const compteDeDemonstration: CompteRelie = {
  agentId,
  titulaire: { id: compteDeTestId, compteDeTest: true },
  liaison: { _tag: 'parUsurpateur', usurpateurId: administrateurId },
}

const ports: ReinitialiserLeCompteRdvPorts = {
  compteTenuPar: async () => compteDeDemonstration,
  tientUnCompte: async () => false,
  restituer: async () => undefined,
  supprimer: async () => undefined,
}

describe('réinitialiser le compte RDV d’un compte de test', () => {
  it('rend à l’administrateur le compte RDV qu’il a relié', async () => {
    expect(
      await reinitialiserLeCompteRdv(ports)({ utilisateurId: compteDeTestId }),
    ).toEqual(
      success({
        _tag: 'rendu',
        restitution: {
          agentId,
          ancienTitulaireId: compteDeTestId,
          usurpateurId: administrateurId,
        },
      }),
    )
  })

  it('conserve le compte RDV quand l’administrateur en tient déjà un autre', async () => {
    expect(
      await reinitialiserLeCompteRdv({
        ...ports,
        tientUnCompte: async () => true,
      })({ utilisateurId: compteDeTestId }),
    ).toEqual(
      success({
        _tag: 'conserve',
        echec: {
          _tag: 'UsurpateurTientDejaUnCompte',
          agentId,
          usurpateurId: administrateurId,
        },
      }),
    )
  })

  it('supprime le compte RDV relié sans usurpation', async () => {
    expect(
      await reinitialiserLeCompteRdv({
        ...ports,
        compteTenuPar: async () => ({
          ...compteDeDemonstration,
          liaison: { _tag: 'directe' },
        }),
      })({ utilisateurId: compteDeTestId }),
    ).toEqual(success({ _tag: 'supprime', agentId }))
  })

  it('ne fait rien quand le compte de test ne tient aucun compte RDV', async () => {
    expect(
      await reinitialiserLeCompteRdv({
        ...ports,
        compteTenuPar: async () => null,
      })({ utilisateurId: compteDeTestId }),
    ).toEqual(success({ _tag: 'aucunCompte' }))
  })
})
