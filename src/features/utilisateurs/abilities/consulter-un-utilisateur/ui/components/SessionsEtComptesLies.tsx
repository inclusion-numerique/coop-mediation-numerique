import type { ReactNode } from 'react'
import { dateAsDayAndTime } from '@/libraries/date'
import {
  AdministrationInfoCard,
  AdministrationInlineLabelsValues,
} from '@/libraries/ui/components'
import type { FicheUtilisateur } from '../../domain'

export const SessionsEtComptesLies = ({
  fiche,
  deconnexion,
}: {
  fiche: FicheUtilisateur
  deconnexion: ReactNode
}) => (
  <AdministrationInfoCard
    title="Sessions de connexion et comptes liés"
    actions={deconnexion}
  >
    <AdministrationInlineLabelsValues
      items={[
        ...(fiche.liaisons.length > 0
          ? fiche.liaisons.map(({ fournisseur, identifiant }) => ({
              label: `Sub ID ${fournisseur}`,
              value: identifiant,
            }))
          : [
              {
                label: 'Compte',
                value: "Aucun provider d'authentification lié",
              },
            ]),
        ...(fiche.sessions.length > 0
          ? fiche.sessions.map(({ libelle, le }) => ({
              label: libelle,
              value: `Expire le ${dateAsDayAndTime(le)}`,
            }))
          : [{ label: 'Session', value: 'Aucune session' }]),
      ]}
    />
  </AdministrationInfoCard>
)
