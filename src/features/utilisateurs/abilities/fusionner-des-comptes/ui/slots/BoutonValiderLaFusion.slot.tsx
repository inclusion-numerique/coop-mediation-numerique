'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { useRouter } from 'next/navigation'
import { useTransition } from 'react'
import { hrefDeLUtilisateur } from '@/features/utilisateurs/ui/presenters/liens.presenter'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { FUSIONNER_DES_COMPTES_ACTION_KEY } from '../../action/fusionner-des-comptes.key'
import { FUSIONNER_DES_COMPTES_ECHECS } from '../labels/fusionner-des-comptes-echecs.labels'

type CompteAValider = {
  readonly id: string
  readonly nom: string
  readonly courriel: string
}

const FusionModal = createModal({
  id: 'valider-fusion-modal',
  isOpenedByDefault: false,
})

export const BoutonValiderLaFusion = ({
  source,
  cible,
}: {
  source: CompteAValider
  cible: CompteAValider
}) => {
  const router = useRouter()
  const [enCours, demarrer] = useTransition()

  const fusionner = () =>
    demarrer(async () => {
      const resultat = await inject(FUSIONNER_DES_COMPTES_ACTION_KEY)({
        sourceId: source.id,
        cibleId: cible.id,
      })

      FusionModal.close()

      if (!resultat.success) {
        createToast({
          priority: 'error',
          message: FUSIONNER_DES_COMPTES_ECHECS[resultat.error.code],
        })
        return
      }

      createToast({
        priority: 'success',
        message: `L’utilisateur ${source.nom} (${source.courriel}) a bien été fusionné avec ${cible.nom} (${cible.courriel})`,
      })
      router.replace(hrefDeLUtilisateur(cible.id))
      router.refresh()
    })

  return (
    <>
      <FusionModal.Component
        title={
          <>
            <span className="fr-icon-git-merge-line" aria-hidden />
            &nbsp; Fusionner des utilisateurs
          </>
        }
        buttons={[
          {
            children: 'Annuler',
            priority: 'secondary',
            onClick: FusionModal.close,
          },
          {
            children: 'Fusionner',
            onClick: fusionner,
            ...buttonLoadingClassname(enCours),
          },
        ]}
      >
        <p className="fr-mb-0">
          Êtes-vous sûr de vouloir fusionner les utilisateurs suivants&nbsp;?
        </p>
        <ul className="fr-mb-8v">
          <li>
            {source.nom} - <strong>{source.courriel}</strong>
          </li>
          <li>
            {cible.nom} - <strong>{cible.courriel}</strong>
          </li>
        </ul>
        <p>
          L’utilisateur {source.nom} <strong>{source.courriel}</strong> sera
          supprimé.
        </p>
        <p>
          Toutes ses données, y compris ses connexions ProConnect, seront
          transférées à l’utilisateur {cible.nom}{' '}
          <strong>{cible.courriel}</strong>.
        </p>
        <p>Cette action est irréversible.</p>
      </FusionModal.Component>
      <Button title="Valider la fusion" {...FusionModal.buttonProps}>
        Valider la fusion
      </Button>
    </>
  )
}
