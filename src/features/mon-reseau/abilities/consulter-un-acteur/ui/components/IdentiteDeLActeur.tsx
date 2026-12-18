'use client'

import type { ButtonProps } from '@codegouvfr/react-dsfr/Button'
import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import Notice from '@codegouvfr/react-dsfr/Notice'
import type { ReactNode } from 'react'
import { dateAsDay } from '@/libraries/date'
import { BackButton } from '@/libraries/ui/components'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import type { Acteur } from '../../../../domain'
import { ProfilEtContact } from '../../../../ui/components/ProfilEtContact'
import { useActionsSurLActeur } from '../hooks/use-actions-sur-l-acteur'
import type {
  ActionsDEquipe,
  StatutAffiche,
} from '../presenters/fiche-acteur.presenter'
import { BadgeDeStatut } from './BadgeDeStatut'

const modaleDeRetrait = createModal({
  id: 'remove-from-team-modal',
  isOpenedByDefault: false,
})

const modaleDInvitation = createModal({
  id: 'invite-to-team-modal',
  isOpenedByDefault: false,
})

const boutonDInvitationEnvoyee = (
  invitationEnvoyeeLe: Date | null,
): ButtonProps[] =>
  invitationEnvoyeeLe === null
    ? []
    : [
        {
          type: 'button',
          disabled: true,
          children: (
            <span className="fr-flex fr-flex-gap-2v">
              <span className="ri-user-add-line" aria-hidden />
              Invitation envoyée le {dateAsDay(invitationEnvoyeeLe)}
            </span>
          ),
          priority: 'tertiary',
          className: 'fr-mb-0',
        },
      ]

const boutonDInvitation = (
  inviter: boolean,
  invitation: boolean,
): ButtonProps[] =>
  inviter
    ? [
        {
          type: 'button',
          children: (
            <span className="fr-flex fr-flex-gap-2v">
              <span className="ri-user-add-line" aria-hidden />
              Inviter dans mon équipe
            </span>
          ),
          priority: 'primary',
          ...modaleDInvitation.buttonProps,
          ...buttonLoadingClassname(invitation, 'fr-mb-0'),
        },
      ]
    : []

const boutonDeRetrait = (retirer: boolean, retrait: boolean): ButtonProps[] =>
  retirer
    ? [
        {
          type: 'button',
          children: (
            <span className="fr-flex fr-flex-gap-2v fr-text-default--error">
              <span className="ri-user-unfollow-line" aria-hidden />
              Retirer de mon équipe
            </span>
          ),
          priority: 'tertiary',
          ...modaleDeRetrait.buttonProps,
          ...buttonLoadingClassname(retrait, 'fr-mb-0'),
        },
      ]
    : []

const boutonDeContact = (courriel: string): ButtonProps => ({
  className: 'fr-mb-0',
  children: (
    <span className="fr-flex fr-flex-gap-2v">
      <span className="ri-mail-line" aria-hidden />
      Contacter par email
    </span>
  ),
  title: 'Contacter par email - client mail',
  linkProps: { href: `mailto:${courriel}` },
  priority: 'tertiary',
})

const boutonsDeLActeur = ({
  actions,
  courriel,
  retrait,
  invitation,
}: {
  actions: ActionsDEquipe
  courriel: string
  retrait: boolean
  invitation: boolean
}): [ButtonProps, ...ButtonProps[]] => {
  const [premier, ...suivants] = [
    ...boutonDInvitationEnvoyee(actions.invitationEnvoyeeLe),
    ...boutonDInvitation(actions.inviter, invitation),
    ...boutonDeRetrait(actions.retirer, retrait),
  ]
  return premier === undefined
    ? [boutonDeContact(courriel)]
    : [premier, ...suivants, boutonDeContact(courriel)]
}

const avertissementDuRetrait = (nomAffiche: string) => (
  <span className="fr-text--left fr-text-default--grey fr-text--regular">
    Vous n’aurez plus accès aux prochaines activités et statistiques enregistrés{' '}
    <b>
      à partir du moment où vous aurez retiré ‘{nomAffiche}’ de votre équipe.
    </b>
    <span className="fr-display-block fr-mt-3w">
      Vous conserverez uniquement l’accès à ses activités et statistiques
      archivés <b>jusqu’à ce jour.</b>
    </span>
  </span>
)

export const IdentiteDeLActeur = ({
  acteur,
  profilCreeLe,
  statut,
  actions,
  coordinateurId,
  retourHref,
  suppressionDesArchives,
}: {
  acteur: Acteur
  profilCreeLe: Date
  statut: StatutAffiche
  actions: ActionsDEquipe
  coordinateurId: string | null
  retourHref: string
  suppressionDesArchives?: ReactNode
}) => {
  const { nomAffiche, courriel } = acteur

  const { retrait, invitation, retirer, inviter } = useActionsSurLActeur({
    nomAffiche,
    courriel,
    mediateurId: acteur.profil.mediation?.mediateurId ?? null,
    coordinateurId,
    fermerLInvitation: modaleDInvitation.close,
  })

  const boutons = boutonsDeLActeur({ actions, courriel, retrait, invitation })

  return (
    <>
      <modaleDeRetrait.Component
        title={`Retirer ‘${nomAffiche}’ de mon équipe`}
        buttons={[
          {
            children: 'Annuler',
            priority: 'secondary',
            onClick: modaleDeRetrait.close,
          },
          { children: 'Retirer de mon équipe', onClick: retirer },
        ]}
      >
        <p className="fr-mb-0">
          Êtes-vous sûr de vouloir retirer ce médiateur numérique de votre
          équipe&nbsp;?
        </p>
        <Notice
          className="fr-notice--flex fr-mt-4v"
          title={avertissementDuRetrait(nomAffiche)}
        />
      </modaleDeRetrait.Component>
      <modaleDInvitation.Component
        title={`Inviter "${nomAffiche}" à rejoindre votre équipe de coordination.`}
        buttons={[
          {
            children: 'Annuler',
            priority: 'secondary',
            onClick: modaleDInvitation.close,
          },
          {
            children: "Envoyer l'invitation",
            onClick: inviter,
            ...buttonLoadingClassname(invitation),
          },
        ]}
      >
        <p className="fr-mb-0">
          <strong>{nomAffiche}</strong> va recevoir une invitation par mail.
        </p>
      </modaleDInvitation.Component>
      <BackButton href={retourHref} />
      <div className="fr-flex fr-direction-column">
        <div className="fr-flex fr-flex-wrap fr-align-items-center fr-mb-3v">
          <p className="fr-mb-0 fr-text-mention--grey fr-text--sm">
            Profil créé le {dateAsDay(profilCreeLe)}&nbsp;&nbsp;·&nbsp;&nbsp;
          </p>
          <BadgeDeStatut statut={statut} />
        </div>
        <h1 className="fr-h2 fr-page-title fr-mb-3v">{nomAffiche}</h1>
        <ProfilEtContact acteur={acteur} className="fr-mb-4v" />
      </div>
      <div className="fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-2v fr-mt-2v fr-mb-12v">
        <ButtonsGroup
          className="fr-mb-0"
          buttonsSize="small"
          buttons={boutons}
          inlineLayoutWhen="md and up"
        />
        {suppressionDesArchives}
      </div>
    </>
  )
}
