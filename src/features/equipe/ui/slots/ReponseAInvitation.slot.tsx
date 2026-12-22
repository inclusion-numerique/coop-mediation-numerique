'use client'

import ButtonsGroup from '@codegouvfr/react-dsfr/ButtonsGroup'
import { hrefDeConnexion } from '@/features/equipe/ui/presenters/liens.presenter'
import { buttonLoadingClassname } from '@/libraries/ui/utils'
import { useReponseAInvitation } from '../hooks/use-reponse-a-invitation'

const ReponseAInvitation = ({
  email,
  coordinateurId,
  lien,
  connecte,
}: {
  email: string
  coordinateurId: string
  lien: string
  connecte: boolean
}) => {
  const { enCours, accepter, refuser } = useReponseAInvitation({
    email,
    coordinateurId,
    lien,
  })

  return (
    <ButtonsGroup
      buttons={[
        connecte
          ? {
              children: 'Accepter l’invitation',
              onClick: accepter,
              ...buttonLoadingClassname(enCours),
            }
          : {
              children: 'Accepter l’invitation',
              linkProps: {
                href: hrefDeConnexion(lien),
              },
            },
        {
          children: 'Refuser l’invitation',
          onClick: refuser,
          priority: 'secondary',
          ...buttonLoadingClassname(enCours),
        },
      ]}
    />
  )
}

export default ReponseAInvitation
