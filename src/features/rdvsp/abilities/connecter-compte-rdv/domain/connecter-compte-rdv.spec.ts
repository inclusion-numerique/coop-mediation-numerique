import { describe, expect, it } from 'vitest'
import { failure, success } from '@/libraries/result'
import type { Agent } from '../../../domain/agent'
import type { CompteRdv, CompteRdvLie } from '../../../domain/compte/compte-rdv'
import { MessageErreurCompte } from '../../../domain/compte/compte-rdv'
import type { CompteRelie } from '../../../domain/compte/compte-relie'
import {
  JetonAcces,
  type JetonsOAuth,
} from '../../../domain/compte/jetons-oauth'
import { ApiIndisponible, JetonRevoque } from '../../../domain/errors'
import { OrganisationId } from '../../../domain/identifiants/organisation-id'
import { RdvAgentId } from '../../../domain/identifiants/rdv-agent-id'
import { UtilisateurCoopId } from '../../../domain/identifiants/utilisateur-coop-id'
import {
  EmailExterne,
  NomExterne,
  PrenomExterne,
} from '../../../domain/identite'
import { CodeAutorisation } from './code-autorisation'
import { connecterCompteRdv, type Usurpation } from './connecter-compte-rdv'
import { CodeAutorisationRefuse } from './errors'
import type { ConnecterCompteRdvPorts } from './ports'

const utilisateurId = UtilisateurCoopId('d10844c6-b6de-402a-a68d-f8328b1d1b0c')
const agentId = RdvAgentId(4242)
const maintenant = new Date('2026-08-17T14:30:00.000Z')

const jetons: JetonsOAuth = {
  acces: JetonAcces('jeton-neuf'),
  rafraichissement: null,
  expiration: null,
  portee: null,
}

const jetonsPrecedents: JetonsOAuth = {
  acces: JetonAcces('jeton-perime'),
  rafraichissement: null,
  expiration: null,
  portee: null,
}

const reglagesConserves = {
  agentId,
  utilisateurId,
  organisationIds: [OrganisationId(10)],
  organisationIdsSansWebhook: [OrganisationId(10)],
  synchroniserDepuis: new Date('2026-01-15T00:00:00.000Z'),
  derniereSynchro: new Date('2026-08-16T06:00:00.000Z'),
  inclureRdvsDansActivites: false,
}

const agent: Agent = {
  id: agentId,
  email: EmailExterne('agent@coop-numerique.anct.gouv.fr'),
  prenom: PrenomExterne('Camille'),
  nom: NomExterne('Martin'),
}

const premierCompte: CompteRdvLie = {
  _tag: 'lie',
  agentId,
  utilisateurId,
  jetons,
  organisationIds: [],
  organisationIdsSansWebhook: [],
  synchroniserDepuis: new Date(2026, 7, 17),
  derniereSynchro: null,
  inclureRdvsDansActivites: true,
}

const compteRelie: CompteRdvLie = {
  ...reglagesConserves,
  _tag: 'lie',
  jetons,
}

const premiereConnexion = {
  compte: premierCompte,
  agentIdPrecedent: null,
  liaison: { _tag: 'directe' },
  rattachement: null,
}

const ports: ConnecterCompteRdvPorts = {
  echangerCode: async () => success(jetons),
  identifierAgent: async () => success(agent),
  compteDeLAgent: async () => null,
  compteTenuPar: async () => null,
  tientUnCompte: async () => false,
  rattacher: async () => undefined,
  compteExistant: async () => null,
  enregistrer: async () => undefined,
  emailDeLUsurpateur: async () =>
    EmailExterne('agent@coop-numerique.anct.gouv.fr'),
}

const sansUsurpation: Usurpation = { _tag: 'aucune' }

const demande = {
  utilisateurId,
  emailUtilisateur: EmailExterne('agent@coop-numerique.anct.gouv.fr'),
  code: CodeAutorisation('code-a-usage-unique'),
  maintenant,
  usurpation: sansUsurpation,
  enProduction: false,
}

const administrateurId = UtilisateurCoopId(
  'a1b2c3d4-0000-4000-8000-000000000001',
)

const usurpationDeTest: Usurpation = {
  _tag: 'enCours',
  usurpateurId: administrateurId,
  compteDeTest: true,
}

const autreAdministrateurId = UtilisateurCoopId(
  'a1b2c3d4-0000-4000-8000-000000000002',
)

const autreCompteDeTestId = UtilisateurCoopId(
  'e10e5c5f-4713-4a14-bba8-3b6051b3b4a2',
)

const autreAgentId = RdvAgentId(5151)

const lieParLAdministrateur = {
  _tag: 'parUsurpateur',
  usurpateurId: administrateurId,
}

const agentReliePlusTot: CompteRelie = {
  agentId,
  titulaire: { id: autreCompteDeTestId, compteDeTest: true },
  liaison: { _tag: 'parUsurpateur', usurpateurId: administrateurId },
}

const compteDuCompteDeTest: CompteRelie = {
  agentId: autreAgentId,
  titulaire: { id: utilisateurId, compteDeTest: true },
  liaison: { _tag: 'parUsurpateur', usurpateurId: autreAdministrateurId },
}

const usurpationDuCompteDeTest = {
  ...demande,
  emailUtilisateur: EmailExterne('demo@coop-numerique.anct.gouv.fr'),
  usurpation: usurpationDeTest,
}

describe('connecter un compte RDV', () => {
  it('lie un premier compte : fenêtre ouverte au début du jour, sans organisation, rendez-vous affichés', async () => {
    expect(await connecterCompteRdv(ports)(demande)).toEqual(
      success(premiereConnexion),
    )
  })

  it.each<{ cas: string; existant: CompteRdv }>([
    {
      cas: 'relève un compte en erreur avec les nouveaux jetons',
      existant: {
        ...reglagesConserves,
        _tag: 'enErreur',
        jetons: jetonsPrecedents,
        erreur: MessageErreurCompte('invalid_grant'),
      },
    },
    {
      cas: 'relève un compte déconnecté, une reconnexion n’étant pas destructive',
      existant: {
        ...reglagesConserves,
        _tag: 'deconnecte',
        deconnexion: new Date('2026-07-08T12:00:00.000Z'),
      },
    },
    {
      cas: 'préserve la fenêtre, les organisations et les réglages d’un compte déjà lié',
      existant: { ...reglagesConserves, _tag: 'lie', jetons: jetonsPrecedents },
    },
  ])('$cas', async ({ existant }) => {
    expect(
      await connecterCompteRdv({
        ...ports,
        compteExistant: async () => existant,
      })(demande),
    ).toEqual(
      success({
        ...premiereConnexion,
        compte: compteRelie,
        agentIdPrecedent: agentId,
      }),
    )
  })

  it('lie un agent dont l’adresse ne diffère que par la casse et les espaces', async () => {
    expect(
      await connecterCompteRdv(ports)({
        ...demande,
        emailUtilisateur: EmailExterne('  Agent@Coop-Numerique.anct.gouv.fr  '),
      }),
    ).toEqual(success(premiereConnexion))
  })

  it('remonte le refus du code d’autorisation sans identifier l’agent', async () => {
    expect(
      await connecterCompteRdv({
        ...ports,
        echangerCode: async () =>
          failure(CodeAutorisationRefuse('invalid_grant')),
      })(demande),
    ).toEqual(
      failure({ _tag: 'CodeAutorisationRefuse', detail: 'invalid_grant' }),
    )
  })

  it('remonte l’échec de l’identification de l’agent', async () => {
    expect(
      await connecterCompteRdv({
        ...ports,
        identifierAgent: async () => failure(JetonRevoque(null)),
      })(demande),
    ).toEqual(failure({ _tag: 'JetonRevoque', agentId: null }))
  })

  it('remonte une indisponibilité de l’API pendant l’identification', async () => {
    expect(
      await connecterCompteRdv({
        ...ports,
        identifierAgent: async () =>
          failure(ApiIndisponible(503, 'maintenance')),
      })(demande),
    ).toEqual(
      failure({
        _tag: 'ApiIndisponible',
        statusCode: 503,
        message: 'maintenance',
      }),
    )
  })

  it('refuse de lier un agent qui ne porte pas l’adresse du compte La Coop', async () => {
    expect(
      await connecterCompteRdv(ports)({
        ...demande,
        emailUtilisateur: EmailExterne('autre@coop-numerique.anct.gouv.fr'),
      }),
    ).toEqual(
      failure({
        _tag: 'EmailAgentDifferent',
        emailCoop: 'autre@coop-numerique.anct.gouv.fr',
        emailAgent: 'agent@coop-numerique.anct.gouv.fr',
      }),
    )
  })

  describe('usurpation d’un compte de test, pour les démonstrations', () => {
    it('lie l’agent qui porte l’adresse de l’administrateur qui usurpe, et retient cet administrateur', async () => {
      expect(await connecterCompteRdv(ports)(usurpationDuCompteDeTest)).toEqual(
        success({ ...premiereConnexion, liaison: lieParLAdministrateur }),
      )
    })

    it('ne retient pas l’administrateur quand l’agent porte l’adresse du compte de test', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          emailDeLUsurpateur: async () =>
            EmailExterne('admin@coop-numerique.anct.gouv.fr'),
        })({
          ...usurpationDuCompteDeTest,
          emailUtilisateur: EmailExterne('agent@coop-numerique.anct.gouv.fr'),
        }),
      ).toEqual(success(premiereConnexion))
    })

    it('rattache au compte de test usurpé l’agent que l’administrateur a relié à un autre compte de test', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => agentReliePlusTot,
        })(usurpationDuCompteDeTest),
      ).toEqual(
        success({
          ...premiereConnexion,
          liaison: lieParLAdministrateur,
          rattachement: {
            agentId,
            ancienTitulaireId: autreCompteDeTestId,
            nouveauTitulaireId: utilisateurId,
            restitution: null,
          },
        }),
      )
    })

    it('rend à son administrateur le compte RDV que le compte de test tenait déjà', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => agentReliePlusTot,
          compteTenuPar: async () => compteDuCompteDeTest,
        })(usurpationDuCompteDeTest),
      ).toEqual(
        success({
          ...premiereConnexion,
          liaison: lieParLAdministrateur,
          rattachement: {
            agentId,
            ancienTitulaireId: autreCompteDeTestId,
            nouveauTitulaireId: utilisateurId,
            restitution: {
              agentId: autreAgentId,
              ancienTitulaireId: utilisateurId,
              usurpateurId: autreAdministrateurId,
            },
          },
        }),
      )
    })

    it('refuse le rattachement quand le compte RDV du compte de test ne peut pas être rendu', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => agentReliePlusTot,
          compteTenuPar: async () => compteDuCompteDeTest,
          tientUnCompte: async () => true,
        })(usurpationDuCompteDeTest),
      ).toEqual(
        failure({
          _tag: 'AgentDejaLie',
          agentId,
          utilisateurId: autreCompteDeTestId,
        }),
      )
    })

    it('reconnecte sans rattachement l’agent déjà tenu par le compte usurpé', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => ({
            ...agentReliePlusTot,
            titulaire: { id: utilisateurId, compteDeTest: true },
          }),
        })(usurpationDuCompteDeTest),
      ).toEqual(
        success({ ...premiereConnexion, liaison: lieParLAdministrateur }),
      )
    })

    it.each<{ cas: string; compte: CompteRelie; usurpation: Usurpation }>([
      {
        cas: 'relié par le même administrateur à un compte réel',
        compte: {
          ...agentReliePlusTot,
          titulaire: { id: autreCompteDeTestId, compteDeTest: false },
        },
        usurpation: usurpationDeTest,
      },
      {
        cas: 'relié par cet administrateur, pendant l’usurpation d’un compte réel',
        compte: agentReliePlusTot,
        usurpation: { ...usurpationDeTest, compteDeTest: false },
      },
    ])('refuse un agent $cas', async ({ compte, usurpation }) => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => compte,
        })({
          ...usurpationDuCompteDeTest,
          emailUtilisateur: EmailExterne('agent@coop-numerique.anct.gouv.fr'),
          usurpation,
        }),
      ).toEqual(
        failure({
          _tag: 'AgentDejaLie',
          agentId,
          utilisateurId: autreCompteDeTestId,
        }),
      )
    })

    it('refuse cet agent pendant l’usurpation d’un compte réel', async () => {
      expect(
        await connecterCompteRdv(ports)({
          ...usurpationDuCompteDeTest,
          usurpation: {
            _tag: 'enCours',
            usurpateurId: administrateurId,
            compteDeTest: false,
          },
        }),
      ).toEqual(
        failure({
          _tag: 'EmailAgentDifferent',
          emailCoop: 'demo@coop-numerique.anct.gouv.fr',
          emailAgent: 'agent@coop-numerique.anct.gouv.fr',
        }),
      )
    })

    it('refuse cet agent sur un compte de test qui n’est pas usurpé', async () => {
      expect(
        await connecterCompteRdv(ports)({
          ...usurpationDuCompteDeTest,
          usurpation: { _tag: 'aucune' },
        }),
      ).toEqual(
        failure({
          _tag: 'EmailAgentDifferent',
          emailCoop: 'demo@coop-numerique.anct.gouv.fr',
          emailAgent: 'agent@coop-numerique.anct.gouv.fr',
        }),
      )
    })

    it('refuse, hors usurpation, un agent tenu par un autre compte La Coop', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => agentReliePlusTot,
        })(demande),
      ).toEqual(
        failure({
          _tag: 'AgentDejaLie',
          agentId,
          utilisateurId: autreCompteDeTestId,
        }),
      )
    })

    it.each<{ cas: string; compte: CompteRelie }>([
      {
        cas: 'relié sans usurpateur connu',
        compte: { ...agentReliePlusTot, liaison: { _tag: 'directe' } },
      },
      {
        cas: 'relié par un autre administrateur',
        compte: {
          ...agentReliePlusTot,
          liaison: {
            _tag: 'parUsurpateur',
            usurpateurId: autreAdministrateurId,
          },
        },
      },
    ])(
      'rattache au compte de test usurpé l’agent de l’administrateur $cas à un autre compte de test',
      async ({ compte }) => {
        expect(
          await connecterCompteRdv({
            ...ports,
            compteDeLAgent: async () => compte,
          })(usurpationDuCompteDeTest),
        ).toEqual(
          success({
            ...premiereConnexion,
            liaison: lieParLAdministrateur,
            rattachement: {
              agentId,
              ancienTitulaireId: autreCompteDeTestId,
              nouveauTitulaireId: utilisateurId,
              restitution: null,
            },
          }),
        )
      },
    )

    it('rattache au compte de test usurpé l’agent dont l’administrateur tient lui-même le compte', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => ({
            ...agentReliePlusTot,
            titulaire: { id: administrateurId, compteDeTest: false },
          }),
        })(usurpationDuCompteDeTest),
      ).toEqual(
        success({
          ...premiereConnexion,
          liaison: lieParLAdministrateur,
          rattachement: {
            agentId,
            ancienTitulaireId: administrateurId,
            nouveauTitulaireId: utilisateurId,
            restitution: null,
          },
        }),
      )
    })

    it('refuse en production l’agent de l’administrateur relié à un autre compte de test', async () => {
      expect(
        await connecterCompteRdv({
          ...ports,
          compteDeLAgent: async () => agentReliePlusTot,
        })({ ...usurpationDuCompteDeTest, enProduction: true }),
      ).toEqual(
        failure({
          _tag: 'AgentDejaLie',
          agentId,
          utilisateurId: autreCompteDeTestId,
        }),
      )
    })

    it('ne retient aucun administrateur en production', async () => {
      expect(
        await connecterCompteRdv(ports)({
          ...usurpationDuCompteDeTest,
          enProduction: true,
        }),
      ).toEqual(success(premiereConnexion))
    })
  })
})
