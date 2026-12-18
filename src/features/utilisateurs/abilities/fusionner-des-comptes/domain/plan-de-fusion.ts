import type {
  Affectation,
  CompteAFusionner,
  EtatDuPartage,
  LienDEquipe,
  Occupation,
  PersonneDeLEntrepot,
  Presence,
} from './compte-a-fusionner'
import type { CompteRdvId } from './identifiants/compte-rdv-id'
import type { PersonneId } from './identifiants/personne-id'
import { type Reprise, reprise } from './reprise'
import {
  type InvitationReprise,
  repriseDesInvitations,
  repriseDesLiensDEquipe,
} from './reprise-des-equipes'

export type RoleDeFusion =
  | { readonly _tag: 'Mediateur' }
  | { readonly _tag: 'Coordinateur' }

export const MEDIATEUR: RoleDeFusion = { _tag: 'Mediateur' }

export const COORDINATEUR: RoleDeFusion = { _tag: 'Coordinateur' }

type RoleDuCompte = { readonly partage: EtatDuPartage }

export type SortDeLaPersonne =
  | { readonly _tag: 'SansPersonne' }
  | { readonly _tag: 'Rattacher'; readonly personneId: PersonneId }
  | {
      readonly _tag: 'Fusionner'
      readonly sourceId: PersonneId
      readonly cibleId: PersonneId
      readonly affectations: Reprise<Affectation>
      readonly occupations: Reprise<Occupation>
    }

export type SortDuCompteRdv =
  | { readonly _tag: 'SansCompteRdv' }
  | { readonly _tag: 'Transferer'; readonly compteRdvId: CompteRdvId }
  | { readonly _tag: 'Supprimer'; readonly compteRdvId: CompteRdvId }

export type PlanDeFusion = {
  readonly rolesACreer: readonly RoleDeFusion[]
  readonly rolesAFusionner: readonly RoleDeFusion[]
  readonly partagesARevoquer: readonly RoleDeFusion[]
  readonly revoqueLe: Date
  readonly presences: Reprise<Presence>
  readonly liensDEquipe: Reprise<LienDEquipe>
  readonly invitations: Reprise<InvitationReprise>
  readonly personne: SortDeLaPersonne
  readonly compteRdv: SortDuCompteRdv
}

const ROLES: readonly {
  readonly role: RoleDeFusion
  readonly de: (compte: CompteAFusionner) => RoleDuCompte | null
}[] = [
  { role: MEDIATEUR, de: ({ mediateur }) => mediateur },
  { role: COORDINATEUR, de: ({ coordinateur }) => coordinateur },
]

const rolesOu = (
  condition: (
    source: RoleDuCompte | null,
    cible: RoleDuCompte | null,
  ) => boolean,
  source: CompteAFusionner,
  cible: CompteAFusionner,
): readonly RoleDeFusion[] =>
  ROLES.filter(({ de }) => condition(de(source), de(cible))).map(
    ({ role }) => role,
  )

const aCreer = (
  source: RoleDuCompte | null,
  cible: RoleDuCompte | null,
): boolean => source !== null && cible === null

const aFusionner = (source: RoleDuCompte | null): boolean => source !== null

const partageARevoquer = (
  source: RoleDuCompte | null,
  cible: RoleDuCompte | null,
): boolean =>
  source?.partage._tag === 'PartageRevoque' && cible?.partage._tag === 'Partage'

const presencesDe = ({ mediateur }: CompteAFusionner): readonly Presence[] =>
  mediateur === null ? [] : mediateur.presences

const repriseDesPresences = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
): Reprise<Presence> =>
  reprise(presencesDe(source), ({ lieuId }) =>
    presencesDe(cible).some((presence) => presence.lieuId === lieuId),
  )

const fusionDesPersonnes = (
  source: PersonneDeLEntrepot,
  cible: PersonneDeLEntrepot,
): SortDeLaPersonne => ({
  _tag: 'Fusionner',
  sourceId: source.id,
  cibleId: cible.id,
  affectations: reprise(source.affectations, (affectation) =>
    cible.affectations.some(
      (autre) =>
        autre.employeuseId === affectation.employeuseId &&
        autre.source === affectation.source,
    ),
  ),
  occupations: reprise(
    source.occupations,
    ({ posteId, employeuseId }) =>
      employeuseId !== null &&
      cible.occupations.some(
        (autre) =>
          autre.posteId === posteId && autre.employeuseId === employeuseId,
      ),
  ),
})

const sortDeLaPersonne = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
): SortDeLaPersonne => {
  if (source.personne === null) {
    return { _tag: 'SansPersonne' }
  }
  if (cible.personne === null) {
    return { _tag: 'Rattacher', personneId: source.personne.id }
  }
  return fusionDesPersonnes(source.personne, cible.personne)
}

const sortDuCompteRdv = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
): SortDuCompteRdv => {
  if (source.compteRdv === null) {
    return { _tag: 'SansCompteRdv' }
  }
  return cible.compteRdv === null
    ? { _tag: 'Transferer', compteRdvId: source.compteRdv }
    : { _tag: 'Supprimer', compteRdvId: source.compteRdv }
}

export const planDeFusion = (
  source: CompteAFusionner,
  cible: CompteAFusionner,
  maintenant: Date,
): PlanDeFusion => ({
  rolesACreer: rolesOu(aCreer, source, cible),
  rolesAFusionner: rolesOu(aFusionner, source, cible),
  partagesARevoquer: rolesOu(partageARevoquer, source, cible),
  revoqueLe: maintenant,
  presences: repriseDesPresences(source, cible),
  liensDEquipe: repriseDesLiensDEquipe(source, cible),
  invitations: repriseDesInvitations(source, cible),
  personne: sortDeLaPersonne(source, cible),
  compteRdv: sortDuCompteRdv(source, cible),
})
