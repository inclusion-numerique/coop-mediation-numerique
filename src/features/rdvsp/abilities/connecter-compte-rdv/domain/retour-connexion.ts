import type { EchecDeConnecterCompteRdv } from './errors'

export type DestinationsDeRetour = {
  readonly redirectToSuccess?: string | undefined
  readonly redirectToError?: string | undefined
}

export type IssuesDuRetour = {
  readonly succes: string
  readonly echec: string
}

const DESTINATION_PAR_DEFAUT = '/coop'

export const issuesDuRetour = (
  destinations: DestinationsDeRetour,
): IssuesDuRetour => ({
  succes: destinations.redirectToSuccess ?? DESTINATION_PAR_DEFAUT,
  echec: destinations.redirectToError ?? DESTINATION_PAR_DEFAUT,
})

export const motifDiagnostic = (erreur: EchecDeConnecterCompteRdv): string =>
  erreur._tag === 'CodeAutorisationRefuse'
    ? `${erreur._tag} (${erreur.detail})`
    : erreur._tag

export type EchecDuRetour =
  | EchecDeConnecterCompteRdv['_tag']
  | 'ConsentementRefuse'
  | 'CodeAutorisationManquant'

export const cheminDeRedirection = (
  chemin: string,
  echec?: EchecDuRetour,
): string =>
  echec === undefined
    ? chemin
    : `${chemin}?${new URLSearchParams({ echec }).toString()}`
