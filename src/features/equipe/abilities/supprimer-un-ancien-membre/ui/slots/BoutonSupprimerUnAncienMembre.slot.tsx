'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import Notice from '@codegouvfr/react-dsfr/Notice'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { dateAsDayConventional } from '@/libraries/date'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { useSuppressionDeLAncienMembre } from '../hooks/use-suppression-de-l-ancien-membre'

const BoutonSupprimerUnAncienMembre = ({
  mediateurId,
  coordinateurId,
  nomAffiche,
  depuis,
  jusquA,
}: {
  mediateurId: string
  coordinateurId: string
  nomAffiche: string
  depuis: Date
  jusquA: Date
}) => {
  const [estMonte, setEstMonte] = useState(false)

  useEffect(() => setEstMonte(true), [])

  const {
    Component: Modale,
    close,
    buttonProps,
  } = createModal({
    id: `delete-from-archive-modal-${mediateurId}`,
    isOpenedByDefault: false,
  })

  const { enCours, supprimer } = useSuppressionDeLAncienMembre({
    mediateurId,
    coordinateurId,
    nomAffiche,
    fermer: close,
  })

  return (
    <>
      {estMonte &&
        createPortal(
          <Modale
            title={`Supprimer définitivement '${nomAffiche}' de vos archives`}
            buttons={[
              { children: 'Annuler', priority: 'secondary', onClick: close },
              {
                children: 'Supprimer définitivement',
                onClick: supprimer,
                ...buttonLoadingClassname(enCours),
              },
            ]}
          >
            <p className="fr-mb-0">
              Êtes-vous sûr de vouloir supprimer définitivement '{nomAffiche}'
              de vos archives&nbsp;?
            </p>
            <Notice
              className="fr-notice--flex fr-mt-4v fr-notice--warning"
              title={
                <span className="fr-text--left fr-text-default--grey fr-text--regular">
                  Vous n'aurez plus accès à ses activités et ses statistiques
                  archivés{' '}
                  <b>
                    du {dateAsDayConventional(depuis)} au{' '}
                    {dateAsDayConventional(jusquA)}.
                  </b>
                </span>
              }
            />
          </Modale>,
          document.body,
        )}
      <Button
        title={`Supprimer définitivement ${nomAffiche} de mon équipe`}
        aria-label={`Supprimer définitivement ${nomAffiche} de mon équipe`}
        size="small"
        priority="tertiary"
        {...buttonProps}
        {...buttonLoadingClassname(
          enCours,
          'fr-text-default--error fr-position-relative fr-index-10',
        )}
      >
        <span className="ri-delete-bin-line" aria-hidden />
      </Button>
    </>
  )
}

export default BoutonSupprimerUnAncienMembre
