import Badge from '@codegouvfr/react-dsfr/Badge'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { hrefDeLUtilisateur } from '@/features/utilisateurs/ui/presenters/liens.presenter'
import { dateAsDay } from '@/libraries/date'
import { numberToString } from '@/libraries/nombre'
import {
  AdministrationInfoCard,
  AdministrationInlineLabelsValues,
} from '@/libraries/ui/components'
import type { MediateurDeLaFiche } from '../../domain'

export const RoleMediateur = ({
  mediateur,
  visibiliteCarto,
}: {
  mediateur: MediateurDeLaFiche
  visibiliteCarto: ReactNode
}) => (
  <AdministrationInfoCard title="Rôle médiateur">
    <AdministrationInlineLabelsValues
      items={[
        { label: 'ID Médiateur', value: mediateur.id },
        { label: 'Créé le', value: dateAsDay(mediateur.creeLe) },
        { label: 'Modifié le', value: dateAsDay(mediateur.modifieLe) },
        {
          label: 'Nombre de bénéficiaires',
          value: numberToString(mediateur.beneficiaires),
        },
        {
          label: 'Nombre d’activités',
          value: numberToString(mediateur.activites),
        },
        { label: 'Lieux d’activité', value: mediateur.lieuxActivite },
        {
          label: 'Visible sur la cartographie',
          value:
            visibiliteCarto ?? (mediateur.visible ? 'Visible' : 'Non visible'),
        },
        {
          label: 'Coordonné(e) par',
          value:
            mediateur.coordinations.length > 0 ? (
              mediateur.coordinations.map(
                ({ coordinateurUtilisateurId, nom }) => (
                  <Link
                    key={coordinateurUtilisateurId}
                    href={hrefDeLUtilisateur(coordinateurUtilisateurId)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {nom}
                  </Link>
                ),
              )
            ) : (
              <Badge severity="warning">Aucune coordination</Badge>
            ),
        },
      ]}
    />
  </AdministrationInfoCard>
)
