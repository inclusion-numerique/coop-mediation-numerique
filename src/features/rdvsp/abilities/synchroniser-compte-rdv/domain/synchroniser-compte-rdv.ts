import {
  type BilanSynchronisation,
  bilanVide,
  changementsTotaux,
  deriveTotale,
} from '@/features/rdvsp/domain/compte/bilan-synchronisation'
import type { CompteRdvUtilisable } from '@/features/rdvsp/domain/compte/compte-rdv'
import {
  type EchecDeSynchronisation,
  messageDeLEchec,
} from '@/features/rdvsp/domain/errors'
import type { MediateurId } from '@/features/rdvsp/domain/identifiants/mediateur-id'
import type { OrganisationId } from '@/features/rdvsp/domain/identifiants/organisation-id'
import {
  type PorteeDeSynchronisation,
  porteeAccessible,
} from '@/features/rdvsp/domain/portee-de-synchronisation'
import type { Rapprochement } from '@/features/rdvsp/domain/rapprochement'
import { TAILLE_DES_LOTS_DE_RDVS } from '@/features/rdvsp/domain/rdv/taille-des-lots'
import { failure, type Result, success } from '@/libraries/result'
import type { EchecDeSynchroniserCompteRdv } from './errors'
import type { ReconcilierRdvs, SynchroniserCompteRdvPorts } from './ports'
import type { PoseDeWebhook } from './poser-les-webhooks'
import { poserLesWebhooks } from './poser-les-webhooks'
import type { ResultatSynchronisation } from './resultat-synchronisation'

export type CompteSynchronise =
  | {
      readonly _tag: 'sansObjet'
      readonly derive: 0
      readonly changements: 0
      readonly synchroniseeLe: Date
    }
  | (ResultatSynchronisation & {
      readonly _tag: 'synchronise'
      readonly synchroniseeLe: Date
      readonly organisationIdsDetachees: readonly OrganisationId[]
      readonly webhooks: readonly PoseDeWebhook[]
      readonly rapprochements: readonly Rapprochement[]
      readonly journal: string
    })

const estSansObjet = (portee: PorteeDeSynchronisation): boolean =>
  portee._tag === 'organisations' && portee.organisationIds.length === 0

const sansObjet = (maintenant: Date): CompteSynchronise => ({
  _tag: 'sansObjet',
  derive: 0,
  changements: 0,
  synchroniseeLe: maintenant,
})

const bilanRdvsVide = {
  rdvs: bilanVide,
  usagers: bilanVide,
  motifs: bilanVide,
  lieux: bilanVide,
  organisationIdsInaccessibles: [],
  rapprochements: [],
}

const rdvsDuMediateur = (
  reconcilierRdvs: ReconcilierRdvs,
  compte: CompteRdvUtilisable,
  portee: PorteeDeSynchronisation,
  mediateurId: MediateurId | null,
  maintenant: Date,
  organisationsRattachees: readonly OrganisationId[],
): ReturnType<ReconcilierRdvs> =>
  mediateurId === null
    ? Promise.resolve(success(bilanRdvsVide))
    : reconcilierRdvs({
        compte,
        portee,
        mediateurId,
        tailleLot: TAILLE_DES_LOTS_DE_RDVS,
        maintenant,
        organisationsRattachees,
      })

const organisationsDeLaPasse = (
  portee: PorteeDeSynchronisation,
  reconcilier: SynchroniserCompteRdvPorts['reconcilierOrganisations'],
  compte: CompteRdvUtilisable,
): ReturnType<SynchroniserCompteRdvPorts['reconcilierOrganisations']> =>
  portee._tag === 'toutesOrganisations'
    ? reconcilier({ compte })
    : Promise.resolve(
        success({
          bilan: bilanVide,
          organisationIdsRecues: compte.organisationIds,
          organisationIdsRattachees: [],
        }),
      )

type ContexteDeLaPasse = {
  readonly compte: CompteRdvUtilisable
  readonly mediateurId: MediateurId | null
  readonly portee: PorteeDeSynchronisation
  readonly maintenant: Date
}

type EchecDUneEtape = {
  readonly echec: EchecDeSynchronisation
  readonly trace: readonly string[]
}

type DonneesDe<Port extends (...parametres: never[]) => Promise<unknown>> =
  Extract<Awaited<ReturnType<Port>>, { readonly success: true }>['data']

type DonneesReconciliees = {
  readonly organisations: DonneesDe<
    SynchroniserCompteRdvPorts['reconcilierOrganisations']
  >
  readonly rdvs: DonneesDe<ReconcilierRdvs>
  readonly trace: readonly string[]
}

type WebhooksInstalles = {
  readonly webhooks: DonneesDe<ReturnType<typeof poserLesWebhooks>>
  readonly trace: readonly string[]
}

const echecDeLEtape = (
  echec: EchecDeSynchronisation,
  trace: readonly string[],
): Result<never, EchecDUneEtape> => failure({ echec, trace })

const reconcilierLesDonnees =
  (ports: SynchroniserCompteRdvPorts) =>
  async ({
    compte,
    mediateurId,
    portee,
    maintenant,
  }: ContexteDeLaPasse): Promise<
    Result<DonneesReconciliees, EchecDUneEtape>
  > => {
    const traceOrganisations = [
      portee._tag === 'toutesOrganisations'
        ? 'réconciliation des organisations'
        : 'organisations non réconciliées (passe restreinte)',
    ]

    const organisations = await organisationsDeLaPasse(
      portee,
      ports.reconcilierOrganisations,
      compte,
    )

    if (!organisations.success) {
      return echecDeLEtape(organisations.error, traceOrganisations)
    }

    const traceRdvs = [
      ...traceOrganisations,
      'organisations réconciliées',
      'réconciliation des rendez-vous',
    ]

    const rdvs = await rdvsDuMediateur(
      ports.reconcilierRdvs,
      compte,
      portee,
      mediateurId,
      maintenant,
      organisations.data.organisationIdsRattachees,
    )

    return rdvs.success
      ? success({
          organisations: organisations.data,
          rdvs: rdvs.data,
          trace: [...traceRdvs, 'rendez-vous réconciliés'],
        })
      : echecDeLEtape(rdvs.error, traceRdvs)
  }

const detacherLesOrganisationsInaccessibles =
  (ports: SynchroniserCompteRdvPorts) =>
  async (
    compte: CompteRdvUtilisable,
    organisationIdsInaccessibles: readonly OrganisationId[],
    traceAnterieure: readonly string[],
  ): Promise<Result<readonly string[], EchecDUneEtape>> => {
    const trace = [
      ...traceAnterieure,
      ...(organisationIdsInaccessibles.length > 0
        ? [
            `organisations inaccessibles détachées : ${organisationIdsInaccessibles.join(', ')}`,
          ]
        : []),
    ]

    const detachement =
      organisationIdsInaccessibles.length > 0
        ? await ports.detacherOrganisations({
            compte,
            organisationIds: organisationIdsInaccessibles,
          })
        : success(undefined)

    return detachement.success
      ? success(trace)
      : echecDeLEtape(detachement.error, trace)
  }

const installerLesWebhooks =
  (ports: SynchroniserCompteRdvPorts) =>
  async (
    { compte, portee }: ContexteDeLaPasse,
    { organisations, rdvs }: DonneesReconciliees,
    traceAnterieure: readonly string[],
  ): Promise<Result<WebhooksInstalles, EchecDUneEtape>> => {
    const trace = [...traceAnterieure, 'installation des webhooks']

    const webhooks = await poserLesWebhooks(ports)({
      compte: {
        ...compte,
        organisationIds: organisations.organisationIdsRecues,
      },
      portee: porteeAccessible(portee, rdvs.organisationIdsInaccessibles),
    })

    return webhooks.success
      ? success({
          webhooks: webhooks.data,
          trace: [...trace, 'webhooks installés'],
        })
      : echecDeLEtape(webhooks.error, trace)
  }

const resultatDeLaPasse = (
  dejaReussie: boolean,
  { organisations, rdvs }: DonneesReconciliees,
  { webhooks }: WebhooksInstalles,
): ResultatSynchronisation => {
  const bilan: BilanSynchronisation = {
    organisations: organisations.bilan,
    rdvs: rdvs.rdvs,
    users: rdvs.usagers,
    motifs: rdvs.motifs,
    lieux: rdvs.lieux,
    webhooks: webhooks.bilan,
  }

  return {
    bilan,
    derive: dejaReussie ? deriveTotale(bilan) : 0,
    changements: changementsTotaux(bilan),
    organisationsSansWebhook: webhooks.organisationsSansWebhook,
  }
}

type PasseTerminee = {
  readonly donnees: DonneesReconciliees
  readonly installation: WebhooksInstalles
}

const derouterLaPasse =
  (ports: SynchroniserCompteRdvPorts) =>
  async (
    contexte: ContexteDeLaPasse,
  ): Promise<Result<PasseTerminee, EchecDUneEtape>> => {
    const donnees = await reconcilierLesDonnees(ports)(contexte)

    if (!donnees.success) {
      return donnees
    }

    const detachement = await detacherLesOrganisationsInaccessibles(ports)(
      contexte.compte,
      donnees.data.rdvs.organisationIdsInaccessibles,
      donnees.data.trace,
    )

    if (!detachement.success) {
      return detachement
    }

    const installation = await installerLesWebhooks(ports)(
      contexte,
      donnees.data,
      detachement.data,
    )

    return installation.success
      ? success({ donnees: donnees.data, installation: installation.data })
      : installation
  }

const consignerLEchec =
  (ports: SynchroniserCompteRdvPorts, journalId: string) =>
  async ({
    echec,
    trace,
  }: EchecDUneEtape): Promise<Result<never, EchecDeSynchroniserCompteRdv>> => {
    const consigne = await ports.echouerJournal({
      journalId,
      message: messageDeLEchec(echec),
      journal: trace.join('\n'),
    })

    return consigne.success ? failure(echec) : consigne
  }

const synchroniserDansLeJournal =
  (ports: SynchroniserCompteRdvPorts) =>
  async (
    contexte: ContexteDeLaPasse,
    dejaReussie: boolean,
    journalId: string,
  ): Promise<Result<CompteSynchronise, EchecDeSynchroniserCompteRdv>> => {
    const passe = await derouterLaPasse(ports)(contexte)

    if (!passe.success) {
      return consignerLEchec(ports, journalId)(passe.error)
    }

    const { donnees, installation } = passe.data
    const resultat = resultatDeLaPasse(dejaReussie, donnees, installation)
    const journal = installation.trace.join('\n')

    const cloture = await ports.cloturerJournal({
      journalId,
      resultat,
      journal,
    })

    if (!cloture.success) {
      return consignerLEchec(
        ports,
        journalId,
      )({
        echec: cloture.error,
        trace: installation.trace,
      })
    }

    return success({
      _tag: 'synchronise',
      ...resultat,
      synchroniseeLe: contexte.maintenant,
      organisationIdsDetachees: donnees.rdvs.organisationIdsInaccessibles,
      webhooks: installation.webhooks.poses,
      rapprochements: donnees.rdvs.rapprochements,
      journal,
    })
  }

const synchroniserLaPorteeUtile =
  (ports: SynchroniserCompteRdvPorts) =>
  async (
    contexte: ContexteDeLaPasse,
  ): Promise<Result<CompteSynchronise, EchecDeSynchroniserCompteRdv>> => {
    const dejaReussie = await ports.aDejaReussiUnePasse(contexte.compte.agentId)

    if (!dejaReussie.success) {
      return dejaReussie
    }

    const ouverture = await ports.ouvrirJournal({
      compte: contexte.compte,
      portee: contexte.portee,
      ouvertLe: contexte.maintenant,
    })

    if (!ouverture.success) {
      return ouverture
    }

    return synchroniserDansLeJournal(ports)(
      contexte,
      dejaReussie.data,
      ouverture.data.journalId,
    )
  }

export const synchroniserCompteRdv =
  (ports: SynchroniserCompteRdvPorts) =>
  async (
    contexte: ContexteDeLaPasse,
  ): Promise<Result<CompteSynchronise, EchecDeSynchroniserCompteRdv>> => {
    const synchronisation = estSansObjet(contexte.portee)
      ? success(sansObjet(contexte.maintenant))
      : await synchroniserLaPorteeUtile(ports)(contexte)

    if (!synchronisation.success) {
      return synchronisation
    }

    const reussite = await ports.noterLaSynchronisationReussie({
      agentId: contexte.compte.agentId,
      synchroniseeLe: synchronisation.data.synchroniseeLe,
    })

    return reussite.success ? synchronisation : reussite
  }
