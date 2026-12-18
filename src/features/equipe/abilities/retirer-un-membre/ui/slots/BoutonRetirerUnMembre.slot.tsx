'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import Notice from '@codegouvfr/react-dsfr/Notice'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { useRetraitDuMembre } from '../hooks/use-retrait-du-membre'

const BoutonRetirerUnMembre = ({
  mediateurId,
  coordinateurId,
  nomAffiche,
}: {
  mediateurId: string
  coordinateurId: string
  nomAffiche: string
}) => {
  const [estMonte, setEstMonte] = useState(false)

  useEffect(() => setEstMonte(true), [])

  const {
    Component: Modale,
    close,
    buttonProps,
  } = createModal({
    id: `remove-from-team-modal-${mediateurId}`,
    isOpenedByDefault: false,
  })

  const { enCours, retirer } = useRetraitDuMembre({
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
            title={`Retirer '${nomAffiche}' de mon équipe`}
            buttons={[
              { children: 'Annuler', priority: 'secondary', onClick: close },
              {
                children: 'Retirer de mon équipe',
                onClick: retirer,
                ...buttonLoadingClassname(enCours),
              },
            ]}
          >
            <p className="fr-mb-0">
              Êtes-vous sûr de vouloir retirer ‘{nomAffiche}’ de votre
              équipe&nbsp;?
            </p>
            <Notice
              className="fr-notice--flex fr-mt-4v"
              title={
                <span className="fr-text--left fr-text-default--grey fr-text--regular">
                  Vous n’aurez plus accès aux prochaines activités et
                  statistiques enregistrés{' '}
                  <b>
                    à partir du moment où vous aurez retiré ‘{nomAffiche}’ de
                    votre équipe.
                  </b>
                  <span className="fr-display-block fr-mt-3w">
                    Vous conserverez uniquement l’accès à ses activités et
                    statistiques archivés <b>jusqu’à ce jour.</b>
                  </span>
                </span>
              }
            />
          </Modale>,
          document.body,
        )}
      <Button
        title={`Retirer ${nomAffiche} de mon équipe`}
        aria-label={`Retirer ${nomAffiche} de mon équipe`}
        size="small"
        priority="tertiary"
        {...buttonProps}
        {...buttonLoadingClassname(
          enCours,
          'fr-text-default--error fr-position-relative fr-index-10',
        )}
      >
        <span className="ri-user-unfollow-line" aria-hidden />
      </Button>
    </>
  )
}

export default BoutonRetirerUnMembre
