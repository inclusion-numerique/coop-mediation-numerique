import type {
  CompteRdv,
  CompteRdvLie,
} from '@/features/rdvsp/domain/compte/compte-rdv'
import type {
  CompteRelie,
  LiaisonDuCompte,
  Rattachement,
} from '@/features/rdvsp/domain/compte/compte-relie'
import type { JetonsOAuth } from '@/features/rdvsp/domain/compte/jetons-oauth'
import { rattachementVers } from '@/features/rdvsp/domain/compte/rattachement'
import type { RdvAgentId } from '@/features/rdvsp/domain/identifiants/rdv-agent-id'
import type { UtilisateurCoopId } from '@/features/rdvsp/domain/identifiants/utilisateur-coop-id'
import type { EmailExterne } from '@/features/rdvsp/domain/identite'
import type { Result } from '@/libraries/result'
import { failure, success } from '@/libraries/result'
import type { CodeAutorisation } from './code-autorisation'
import type { CompteConnecte } from './compte-connecte'
import {
  AgentDejaLie,
  type EchecDeConnecterCompteRdv,
  EmailAgentDifferent,
} from './errors'
import type { ConnecterCompteRdvPorts } from './ports'

const debutDuJour = (maintenant: Date): Date =>
  new Date(
    maintenant.getFullYear(),
    maintenant.getMonth(),
    maintenant.getDate(),
  )

const compteApresConnexion = ({
  existant,
  agentId,
  utilisateurId,
  jetons,
  maintenant,
}: {
  readonly existant: CompteRdv | null
  readonly agentId: RdvAgentId
  readonly utilisateurId: UtilisateurCoopId
  readonly jetons: JetonsOAuth
  readonly maintenant: Date
}): CompteRdvLie => ({
  _tag: 'lie',
  agentId,
  utilisateurId,
  jetons,
  organisationIds: existant?.organisationIds ?? [],
  organisationIdsSansWebhook: existant?.organisationIdsSansWebhook ?? [],
  synchroniserDepuis: existant?.synchroniserDepuis ?? debutDuJour(maintenant),
  derniereSynchro: existant?.derniereSynchro ?? null,
  inclureRdvsDansActivites: existant?.inclureRdvsDansActivites ?? true,
})

export type Usurpation =
  | { readonly _tag: 'aucune' }
  | {
      readonly _tag: 'enCours'
      readonly usurpateurId: UtilisateurCoopId
      readonly compteDeTest: boolean
    }

const emailDeDemonstration = async ({
  usurpation,
  emailDeLUsurpateur,
}: {
  readonly usurpation: Usurpation
  readonly emailDeLUsurpateur: ConnecterCompteRdvPorts['emailDeLUsurpateur']
}): Promise<EmailExterne | null> =>
  // Stryker disable next-line ConditionalExpression: sans usurpation, compteDeTest est absent et la condition reste fausse
  usurpation._tag === 'enCours' && usurpation.compteDeTest
    ? await emailDeLUsurpateur(usurpation.usurpateurId)
    : null

const liaisonDeLaConnexion = ({
  usurpation,
  emailAgent,
  demonstration,
  enProduction,
}: {
  readonly usurpation: Usurpation
  readonly emailAgent: EmailExterne
  readonly demonstration: EmailExterne | null
  readonly enProduction: boolean
}): LiaisonDuCompte =>
  // Stryker disable next-line ConditionalExpression: sans usurpation, l'adresse de démonstration est nulle et ne peut égaler celle de l'agent
  usurpation._tag === 'enCours' && !enProduction && emailAgent === demonstration
    ? { _tag: 'parUsurpateur', usurpateurId: usurpation.usurpateurId }
    : { _tag: 'directe' }

const recuperableParLUsurpateur = (
  compte: CompteRelie,
  liaison: LiaisonDuCompte,
): boolean =>
  liaison._tag === 'parUsurpateur' &&
  (compte.titulaire.compteDeTest ||
    compte.titulaire.id === liaison.usurpateurId)

const rattachementDeLAgent = async ({
  compte,
  utilisateurId,
  liaison,
  compteTenuPar,
  tientUnCompte,
}: {
  readonly compte: CompteRelie | null
  readonly utilisateurId: UtilisateurCoopId
  readonly liaison: LiaisonDuCompte
  readonly compteTenuPar: ConnecterCompteRdvPorts['compteTenuPar']
  readonly tientUnCompte: ConnecterCompteRdvPorts['tientUnCompte']
}): Promise<Result<Rattachement | null, AgentDejaLie>> => {
  if (compte === null || compte.titulaire.id === utilisateurId) {
    return success(null)
  }

  const dejaLie = failure(AgentDejaLie(compte.agentId, compte.titulaire.id))

  if (!recuperableParLUsurpateur(compte, liaison)) {
    return dejaLie
  }

  const rattachement = await rattachementVers({
    compteTenuPar,
    tientUnCompte,
  })({ compte, cibleId: utilisateurId })

  return rattachement.success ? rattachement : dejaLie
}

type AgentAuthentifie = {
  readonly jetons: JetonsOAuth
  readonly agent: Extract<
    Awaited<ReturnType<ConnecterCompteRdvPorts['identifierAgent']>>,
    { readonly success: true }
  >['data']
  readonly demonstration: Awaited<ReturnType<typeof emailDeDemonstration>>
}

const authentifierLAgent =
  ({
    echangerCode,
    identifierAgent,
    emailDeLUsurpateur,
  }: Pick<
    ConnecterCompteRdvPorts,
    'echangerCode' | 'identifierAgent' | 'emailDeLUsurpateur'
  >) =>
  async ({
    code,
    usurpation,
    emailUtilisateur,
  }: {
    readonly code: CodeAutorisation
    readonly usurpation: Usurpation
    readonly emailUtilisateur: EmailExterne
  }): Promise<Result<AgentAuthentifie, EchecDeConnecterCompteRdv>> => {
    const jetons = await echangerCode(code)

    if (!jetons.success) {
      return jetons
    }

    const agent = await identifierAgent(jetons.data)

    if (!agent.success) {
      return agent
    }

    const demonstration = await emailDeDemonstration({
      usurpation,
      emailDeLUsurpateur,
    })

    return agent.data.email === emailUtilisateur ||
      agent.data.email === demonstration
      ? success({ jetons: jetons.data, agent: agent.data, demonstration })
      : failure(EmailAgentDifferent(emailUtilisateur, agent.data.email))
  }

const rattacherLAgent =
  (ports: ConnecterCompteRdvPorts) =>
  async ({
    agentId,
    utilisateurId,
    liaison,
  }: {
    readonly agentId: RdvAgentId
    readonly utilisateurId: UtilisateurCoopId
    readonly liaison: LiaisonDuCompte
  }): Promise<Result<Rattachement | null, AgentDejaLie>> => {
    const rattachement = await rattachementDeLAgent({
      compte: await ports.compteDeLAgent(agentId),
      utilisateurId,
      liaison,
      compteTenuPar: ports.compteTenuPar,
      tientUnCompte: ports.tientUnCompte,
    })

    if (rattachement.success && rattachement.data !== null) {
      await ports.rattacher(rattachement.data)
    }

    return rattachement
  }

const enregistrerLaConnexion =
  ({ compteExistant, enregistrer }: ConnecterCompteRdvPorts) =>
  async ({
    agentId,
    utilisateurId,
    jetons,
    maintenant,
    liaison,
    rattachement,
  }: Pick<CompteConnecte, 'liaison' | 'rattachement'> & {
    readonly agentId: RdvAgentId
    readonly utilisateurId: UtilisateurCoopId
    readonly jetons: JetonsOAuth
    readonly maintenant: Date
  }): Promise<CompteConnecte> => {
    const existant = await compteExistant({ agentId, utilisateurId })

    const connexion: CompteConnecte = {
      compte: compteApresConnexion({
        existant,
        agentId,
        utilisateurId,
        jetons,
        maintenant,
      }),
      agentIdPrecedent: existant?.agentId ?? null,
      liaison,
      rattachement,
    }

    await enregistrer(connexion)

    return connexion
  }

export const connecterCompteRdv =
  (ports: ConnecterCompteRdvPorts) =>
  async ({
    utilisateurId,
    emailUtilisateur,
    code,
    maintenant,
    usurpation,
    enProduction,
  }: {
    readonly utilisateurId: UtilisateurCoopId
    readonly emailUtilisateur: EmailExterne
    readonly code: CodeAutorisation
    readonly maintenant: Date
    readonly usurpation: Usurpation
    readonly enProduction: boolean
  }): Promise<Result<CompteConnecte, EchecDeConnecterCompteRdv>> => {
    const authentification = await authentifierLAgent(ports)({
      code,
      usurpation,
      emailUtilisateur,
    })

    if (!authentification.success) {
      return authentification
    }

    const { jetons, agent, demonstration } = authentification.data

    const liaison = liaisonDeLaConnexion({
      usurpation,
      emailAgent: agent.email,
      demonstration,
      enProduction,
    })

    const rattachement = await rattacherLAgent(ports)({
      agentId: agent.id,
      utilisateurId,
      liaison,
    })

    if (!rattachement.success) {
      return rattachement
    }

    return success(
      await enregistrerLaConnexion(ports)({
        agentId: agent.id,
        utilisateurId,
        jetons,
        maintenant,
        liaison,
        rattachement: rattachement.data,
      }),
    )
  }
