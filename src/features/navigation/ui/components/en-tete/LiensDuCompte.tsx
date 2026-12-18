import Link from 'next/link'
import { Fragment, type ReactNode } from 'react'
import { hrefDeLEquipe } from '@/features/navigation/ui/presenters/liens.presenter'
import { IdentiteDuCompte } from './IdentiteDuCompte'
import { LienDuCompte } from './LienDuCompte'
import { MaStructureEmployeuseDuCompte } from './MaStructureEmployeuseDuCompte'
import { MesEquipes } from './MesEquipes'

type CoordinationDuMediateur = {
  readonly coordinateur: {
    readonly id: string
    readonly user: { readonly name: string | null }
    readonly mediateursCoordonnes: readonly { readonly mediateurId: string }[]
  }
}

export type UtilisateurDeLaNavigation = {
  readonly role: 'User' | 'Admin'
  readonly inscriptionValidee: string | null
  readonly name: string | null
  readonly email: string
  readonly firstName: string | null
  readonly lastName: string | null
  readonly usurper: { readonly id: string } | null
  readonly emplois: readonly {
    readonly structure: { readonly nom: string | null }
  }[]
  readonly coordinateur: { readonly id: string } | null
  readonly mediateur: {
    readonly id: string
    readonly _count: { readonly enActivite: number }
    readonly coordinations: readonly CoordinationDuMediateur[]
  } | null
}

const isLimitedToInscription = (
  user: Pick<UtilisateurDeLaNavigation, 'role' | 'inscriptionValidee'>,
) => user.role === 'User' && !user.inscriptionValidee

const toMediateurId = ({ mediateurId }: { mediateurId: string }) => mediateurId

const onlyTeamsWith =
  (user: UtilisateurDeLaNavigation) =>
  (coordination: {
    readonly coordinateur: {
      readonly mediateursCoordonnes: readonly { readonly mediateurId: string }[]
    }
  }) =>
    user.mediateur?.id != null &&
    coordination.coordinateur.mediateursCoordonnes
      .map(toMediateurId)
      .includes(user.mediateur.id)

const lienVersMonEquipe = (
  estCoordinateur: boolean,
  coordinations: readonly CoordinationDuMediateur[],
): '/coop/mon-equipe' | ReturnType<typeof hrefDeLEquipe> | null => {
  if (estCoordinateur) {
    return '/coop/mon-equipe'
  }
  const [coordinationUnique, ...autres] = coordinations
  return coordinationUnique !== undefined && autres.length === 0
    ? hrefDeLEquipe(coordinationUnique.coordinateur.id)
    : null
}

const DECONNEXION = (
  <li>
    <Link className="fr-nav__link fr-display-block" href="/deconnexion">
      <span
        className="fr-icon-logout-box-r-line fr-icon--sm fr-mr-1w"
        style={{ color: 'var(--blue-france-sun-113-625)' }}
        aria-hidden
      />
      Se déconnecter
    </Link>
  </li>
)

export const LiensDuCompte = ({
  user,
  terminerUsurpation,
}: {
  user: UtilisateurDeLaNavigation
  terminerUsurpation: ReactNode
}) => {
  const structureEmployeuse = user.emplois.at(0)

  const restricted = isLimitedToInscription(user)

  const mediateurCoordinations = user.mediateur?.coordinations.filter(
    onlyTeamsWith(user),
  )
  const lienDeMonEquipe = lienVersMonEquipe(
    user.coordinateur !== null,
    mediateurCoordinations ?? [],
  )

  return (
    <ul className="fr-menu__list">
      <IdentiteDuCompte name={user.name} email={user.email} />
      {!restricted && (
        <li>
          <LienDuCompte
            className="fr-nav__link fr-display-block"
            href="/coop/mon-profil"
            icone="ri-account-circle-line fr-mr-1w"
          >
            Voir mon profil
          </LienDuCompte>
        </li>
      )}
      {!restricted && user.mediateur && (
        <li>
          <LienDuCompte
            className="fr-nav__link fr-display-block"
            href="/coop/lieux-activite"
            icone="ri-home-office-line fr-mr-1w"
          >
            Voir mes lieux d’activités ·{' '}
            <span className="fr-text--bold">
              {user.mediateur?._count.enActivite}
            </span>
          </LienDuCompte>
        </li>
      )}
      {!restricted && lienDeMonEquipe !== null && (
        <li>
          <LienDuCompte
            className="fr-nav__link fr-display-block fr-border--bottom-0"
            href={lienDeMonEquipe}
            icone="ri-group-2-line fr-mr-1w"
          >
            Voir mon équipe
          </LienDuCompte>
        </li>
      )}
      {!restricted && (user.mediateur || user.coordinateur) && (
        <li>
          <LienDuCompte
            className="fr-nav__link fr-display-block"
            href="/coop/tags"
            icone="ri-price-tag-3-line fr-mr-2v"
          >
            Voir mes tags
          </LienDuCompte>
        </li>
      )}
      {!(restricted || user.coordinateur) &&
        (mediateurCoordinations?.length ?? 0) > 1 && (
          <MesEquipes coordinations={mediateurCoordinations ?? []} />
        )}
      {!restricted && structureEmployeuse && (
        <MaStructureEmployeuseDuCompte
          nom={structureEmployeuse.structure.nom}
        />
      )}
      {user.usurper && (
        <Fragment key="terminer-usurpation">{terminerUsurpation}</Fragment>
      )}
      {DECONNEXION}
    </ul>
  )
}
