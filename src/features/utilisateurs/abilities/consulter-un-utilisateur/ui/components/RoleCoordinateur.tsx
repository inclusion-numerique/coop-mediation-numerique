import Button from '@codegouvfr/react-dsfr/Button'
import type { ReactNode } from 'react'
import { hrefDAjoutALEquipe } from '@/features/utilisateurs/ui/presenters/liens.presenter'
import { dateAsDay } from '@/libraries/date'
import { numberToString } from '@/libraries/nombre'
import {
  AdministrationInfoCard,
  AdministrationInlineLabelsValues,
} from '@/libraries/ui/components'
import type { CoordinateurDeLaFiche, FicheUtilisateur } from '../../domain'

export const RoleCoordinateur = ({
  coordinateur,
  equipe,
  utilisateurId,
}: {
  coordinateur: CoordinateurDeLaFiche
  equipe: ReactNode
  utilisateurId: FicheUtilisateur['id']
}) => (
  <AdministrationInfoCard title="Rôle coordinateur" id="coordinateur">
    <AdministrationInlineLabelsValues
      items={[
        { label: 'ID Coordinateur', value: coordinateur.id },
        { label: 'Créé le', value: dateAsDay(coordinateur.creeLe) },
        {
          label: 'Modifié le',
          value: dateAsDay(coordinateur.modifieLe),
        },
        {
          label: 'Nombre de médiateurs coordonnés',
          value: numberToString(coordinateur.mediateursCoordonnes),
        },
      ]}
    />
    {equipe !== null && (
      <>
        <div className="fr-flex fr-mt-8v fr-mb-6v fr-align-items-center fr-justify-content-space-between">
          <h3 className="fr-h5 fr-mb-0">Équipe</h3>
          <Button
            iconId="fr-icon-user-add-line"
            priority="secondary"
            size="small"
            linkProps={{
              href: hrefDAjoutALEquipe(utilisateurId),
            }}
          >
            Ajouter un membre
          </Button>
        </div>
        {equipe}
      </>
    )}
  </AdministrationInfoCard>
)
