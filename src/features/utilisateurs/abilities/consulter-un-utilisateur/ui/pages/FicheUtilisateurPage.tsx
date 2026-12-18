import Tag from '@codegouvfr/react-dsfr/Tag'
import type { ReactNode } from 'react'
import { coordinateurDe, mediateurDe } from '@/features/utilisateurs/domain'
import { BadgeStatutCompte } from '@/features/utilisateurs/ui/components/BadgeStatutCompte'
import {
  ContenuPrincipal,
  SkipLinksPortal,
} from '@/libraries/liens-d-evitement/composants'
import {
  AdministrationBreadcrumbs,
  AdministrationInfoCard,
  AdministrationTitle,
  CoopPageContainer,
} from '@/libraries/ui/components'
import type { FicheUtilisateur } from '../../domain'
import { DetailsDeLUtilisateur } from '../components/DetailsDeLUtilisateur'
import { Evenements } from '../components/Evenements'
import { RoleCoordinateur } from '../components/RoleCoordinateur'
import { RoleMediateur } from '../components/RoleMediateur'
import { SessionsEtComptesLies } from '../components/SessionsEtComptesLies'
import {
  compteSupprime,
  etiquettesDuCompte,
} from '../presenters/fiche-utilisateur.presenter'

export type SectionsDeLaFiche = {
  readonly roles: ReactNode
  readonly suppression: ReactNode
  readonly avertissements: ReactNode
  readonly usurpation: ReactNode
  readonly deconnexion: ReactNode
  readonly visibiliteCarto: ReactNode
  readonly equipe: ReactNode
  readonly employeuses: ReactNode
  readonly lieux: ReactNode
  readonly statistiques: ReactNode
}

export const FicheUtilisateurPage = ({
  fiche,
  sections,
}: {
  fiche: FicheUtilisateur
  sections: SectionsDeLaFiche
}) => {
  const mediateur = mediateurDe(fiche.rattachements)
  const coordinateur = coordinateurDe(fiche.rattachements)
  const supprime = compteSupprime(fiche)
  const deconnexion = supprime ? null : sections.deconnexion
  const visibiliteCarto = supprime ? null : sections.visibiliteCarto

  return (
    <CoopPageContainer size={64}>
      <SkipLinksPortal />
      <AdministrationBreadcrumbs
        currentPage={fiche.nomAffiche}
        parents={[
          {
            label: 'Utilisateurs',
            linkProps: { href: '/administration/utilisateurs' },
          },
        ]}
      />
      <ContenuPrincipal>
        <AdministrationTitle
          icon="fr-icon-user-line"
          actions={
            supprime ? null : (
              <div className="fr-flex fr-flex-wrap fr-flex-gap-2v">
                {sections.roles}
                {fiche.role === 'User' && sections.suppression}
              </div>
            )
          }
        >
          {fiche.nomAffiche} <span className="fr-mx-1v" />{' '}
          <BadgeStatutCompte statut={fiche.statut} />
        </AdministrationTitle>
        {sections.avertissements}
        <div className="fr-flex fr-flex-wrap fr-flex-gap-2v fr-mb-6v">
          {etiquettesDuCompte(fiche).map((etiquette) => (
            <Tag key={etiquette} small>
              {etiquette}
            </Tag>
          ))}
        </div>
        <DetailsDeLUtilisateur
          fiche={fiche}
          supprime={supprime}
          usurpation={sections.usurpation}
          deconnexion={deconnexion}
        />
        {mediateur !== null && (
          <RoleMediateur
            mediateur={mediateur}
            visibiliteCarto={visibiliteCarto}
          />
        )}
        {coordinateur !== null && (
          <RoleCoordinateur
            coordinateur={coordinateur}
            equipe={sections.equipe}
            utilisateurId={fiche.id}
          />
        )}
        {sections.statistiques}
        {(mediateur !== null || coordinateur !== null) && sections.employeuses}
        {mediateur !== null && sections.lieux}
        <SessionsEtComptesLies fiche={fiche} deconnexion={deconnexion} />
        <AdministrationInfoCard title="Mutations">
          <Evenements
            evenements={fiche.mutations}
            prefixe="Date:"
            vide="Aucune mutation enregistrée."
          />
        </AdministrationInfoCard>
      </ContenuPrincipal>
    </CoopPageContainer>
  )
}
