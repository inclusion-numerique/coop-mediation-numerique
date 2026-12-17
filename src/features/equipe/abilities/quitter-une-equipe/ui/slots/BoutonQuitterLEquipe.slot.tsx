'use client'

import Button from '@codegouvfr/react-dsfr/Button'
import { createModal } from '@codegouvfr/react-dsfr/Modal'
import { useRouter } from 'next/navigation'
import { inject } from '@/libraries/nextjs/injection'
import { createToast } from '@/libraries/ui/toast'
import { QUITTER_UNE_EQUIPE_ACTION_KEY } from '../../action/quitter-une-equipe.key'
import { QUITTER_UNE_EQUIPE_ECHECS } from '../labels/quitter-une-equipe-echecs.labels'

const modale = createModal({
  id: 'leave-team-modal',
  isOpenedByDefault: false,
})

const BoutonQuitterLEquipe = ({
  coordinateurId,
}: {
  coordinateurId: string
}) => {
  const router = useRouter()

  const quitter = async () => {
    const resultat = await inject(QUITTER_UNE_EQUIPE_ACTION_KEY)({
      coordinateurId,
    })

    if (!resultat.success) {
      modale.close()
      createToast({
        priority: 'error',
        message: QUITTER_UNE_EQUIPE_ECHECS[resultat.error.code],
      })
      return
    }

    router.push('/coop')
    router.refresh()
  }

  return (
    <>
      <modale.Component
        title="Quitter l’équipe"
        buttons={[
          { children: 'Annuler', priority: 'secondary', onClick: modale.close },
          { children: 'Quitter l’équipe', onClick: quitter },
        ]}
      >
        <p className="fr-mb-6v">
          Êtes-vous sûr de vouloir quitter votre équipe&nbsp;?
        </p>
        <p className="fr-mb-0">
          En quittant cette équipe, votre coordinateur n’aura plus accès à vos
          statistiques et vous ne serez plus référencé comme membre de l’équipe.
        </p>
      </modale.Component>
      <Button priority="secondary" {...modale.buttonProps}>
        Quitter l’équipe
      </Button>
    </>
  )
}

export default BoutonQuitterLEquipe
