import { describe, expect, it } from 'vitest'
import { failure, success } from '@/libraries/result'
import type { CompteRelie } from '../../../domain/compte/compte-relie'
import { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import type { SuivreLUsurpationPorts } from './ports'
import { RaisonSansSuivi } from './suivi-de-l-usurpation'
import { suivreLUsurpation } from './suivre-l-usurpation'

const administrateurId = UtilisateurCoopId(
  'a1b2c3d4-0000-4000-8000-000000000001',
)
const autreAdministrateurId = UtilisateurCoopId(
  'a1b2c3d4-0000-4000-8000-000000000002',
)
const compteDeTestUsurpeId = UtilisateurCoopId(
  'd10844c6-b6de-402a-a68d-f8328b1d1b0c',
)
const autreCompteDeTestId = UtilisateurCoopId(
  'e10e5c5f-4713-4a14-bba8-3b6051b3b4a2',
)
const agentDeLAdministrateur = RdvAgentId(4242)
const agentDuCompteDeTest = RdvAgentId(5151)
const maintenant = new Date('2026-12-01T10:00:00.000Z')

const compteDeLAdministrateur: CompteRelie = {
  agentId: agentDeLAdministrateur,
  titulaire: { id: autreCompteDeTestId, compteDeTest: true },
  liaison: { _tag: 'parUsurpateur', usurpateurId: administrateurId },
}

const compteDuCompteDeTest: CompteRelie = {
  agentId: agentDuCompteDeTest,
  titulaire: { id: compteDeTestUsurpeId, compteDeTest: true },
  liaison: { _tag: 'parUsurpateur', usurpateurId: autreAdministrateurId },
}

const ports: SuivreLUsurpationPorts = {
  compteReliePar: async () => compteDeLAdministrateur,
  compteTenuPar: async () => null,
  tientUnCompte: async () => false,
  rattacher: async () => undefined,
  demanderLaSynchronisation: async () => undefined,
}

const usurpationDUnCompteDeTest = {
  usurpateurId: administrateurId,
  cible: { id: compteDeTestUsurpeId, compteDeTest: true },
  enProduction: false,
  maintenant,
}

const synchronisationDuCompteDeTest = {
  usurpateurId: administrateurId,
  utilisateurId: compteDeTestUsurpeId,
  maintenant,
}

const rattachementSansRestitution = {
  agentId: agentDeLAdministrateur,
  ancienTitulaireId: autreCompteDeTestId,
  nouveauTitulaireId: compteDeTestUsurpeId,
  restitution: null,
}

describe('suivre l’usurpation', () => {
  it('rattache au compte de test usurpé le compte RDV relié par l’administrateur', async () => {
    expect(await suivreLUsurpation(ports)(usurpationDUnCompteDeTest)).toEqual(
      success({
        _tag: 'rattache',
        rattachement: rattachementSansRestitution,
        synchronisation: synchronisationDuCompteDeTest,
      }),
    )
  })

  it('rattache le compte RDV que l’administrateur tient lui-même', async () => {
    expect(
      await suivreLUsurpation({
        ...ports,
        compteReliePar: async () => ({
          ...compteDeLAdministrateur,
          titulaire: { id: administrateurId, compteDeTest: false },
        }),
      })(usurpationDUnCompteDeTest),
    ).toEqual(
      success({
        _tag: 'rattache',
        synchronisation: synchronisationDuCompteDeTest,
        rattachement: {
          ...rattachementSansRestitution,
          ancienTitulaireId: administrateurId,
        },
      }),
    )
  })

  it('rend à l’autre administrateur le compte RDV que le compte de test tenait', async () => {
    expect(
      await suivreLUsurpation({
        ...ports,
        compteTenuPar: async () => compteDuCompteDeTest,
      })(usurpationDUnCompteDeTest),
    ).toEqual(
      success({
        _tag: 'rattache',
        synchronisation: synchronisationDuCompteDeTest,
        rattachement: {
          ...rattachementSansRestitution,
          restitution: {
            agentId: agentDuCompteDeTest,
            ancienTitulaireId: compteDeTestUsurpeId,
            usurpateurId: autreAdministrateurId,
          },
        },
      }),
    )
  })

  it('ne bouge rien quand le compte de test tient un compte relié sans usurpation', async () => {
    expect(
      await suivreLUsurpation({
        ...ports,
        compteTenuPar: async () => ({
          ...compteDuCompteDeTest,
          liaison: { _tag: 'directe' },
        }),
      })(usurpationDUnCompteDeTest),
    ).toEqual(
      failure({ _tag: 'UsurpateurInconnu', agentId: agentDuCompteDeTest }),
    )
  })

  it('ne bouge rien quand l’autre administrateur tient déjà un compte RDV', async () => {
    expect(
      await suivreLUsurpation({
        ...ports,
        compteTenuPar: async () => compteDuCompteDeTest,
        tientUnCompte: async () => true,
      })(usurpationDUnCompteDeTest),
    ).toEqual(
      failure({
        _tag: 'UsurpateurTientDejaUnCompte',
        agentId: agentDuCompteDeTest,
        usurpateurId: autreAdministrateurId,
      }),
    )
  })

  it.each<{
    cas: string
    ports: SuivreLUsurpationPorts
    usurpation: typeof usurpationDUnCompteDeTest
    raison: RaisonSansSuivi
  }>([
    {
      cas: 'ne bouge jamais rien en production',
      ports,
      usurpation: { ...usurpationDUnCompteDeTest, enProduction: true },
      raison: RaisonSansSuivi('Production'),
    },
    {
      cas: 'ne donne jamais le compte RDV d’un administrateur à un compte réel',
      ports,
      usurpation: {
        ...usurpationDUnCompteDeTest,
        cible: { id: compteDeTestUsurpeId, compteDeTest: false },
      },
      raison: RaisonSansSuivi('CompteReel'),
    },
    {
      cas: 'ne bouge rien quand l’administrateur n’a relié aucun compte RDV',
      ports: { ...ports, compteReliePar: async () => null },
      usurpation: usurpationDUnCompteDeTest,
      raison: RaisonSansSuivi('AucunCompteRelie'),
    },
    {
      cas: 'ne bouge rien quand le compte RDV est déjà sur le compte de test usurpé',
      ports: {
        ...ports,
        compteReliePar: async () => ({
          ...compteDeLAdministrateur,
          titulaire: { id: compteDeTestUsurpeId, compteDeTest: true },
        }),
      },
      usurpation: usurpationDUnCompteDeTest,
      raison: RaisonSansSuivi('DejaRattache'),
    },
    {
      cas: 'ne reprend jamais un compte RDV tenu par un compte réel',
      ports: {
        ...ports,
        compteReliePar: async () => ({
          ...compteDeLAdministrateur,
          titulaire: { id: autreCompteDeTestId, compteDeTest: false },
        }),
      },
      usurpation: usurpationDUnCompteDeTest,
      raison: RaisonSansSuivi('TitulaireReel'),
    },
  ])('$cas', async ({ ports: portsDuCas, usurpation, raison }) => {
    expect(await suivreLUsurpation(portsDuCas)(usurpation)).toEqual(
      success({ _tag: 'sansSuivi', raison }),
    )
  })
})
