import Badge from '@codegouvfr/react-dsfr/Badge'
import Button from '@codegouvfr/react-dsfr/Button'
import type { ReactNode } from 'react'
import { inscription, type Jalon } from '@/features/utilisateurs/domain'
import { hrefDeLaFusion } from '@/features/utilisateurs/ui/presenters/liens.presenter'
import {
  dateAsDay,
  dateAsDayAndTime,
  dateAsDayAndTimeInTimeZone,
} from '@/libraries/date'
import {
  AdministrationInfoCard,
  AdministrationInlineLabelsValues,
  AdministrationMailtoLink,
} from '@/libraries/ui/components'
import type { FicheUtilisateur } from '../../domain'
import {
  renseigne,
  telephoneAffiche,
} from '../presenters/fiche-utilisateur.presenter'

const aParis = (jalon: Jalon): string =>
  jalon._tag === 'Le'
    ? dateAsDayAndTimeInTimeZone(jalon.date, 'Europe/Paris')
    : 'Jamais'

const inscriptionValidee = (jalon: Jalon): string =>
  jalon._tag === 'Le' ? dateAsDayAndTime(jalon.date) : 'Non'

export const DetailsDeLUtilisateur = ({
  fiche,
  supprime,
  usurpation,
  deconnexion,
}: {
  fiche: FicheUtilisateur
  supprime: boolean
  usurpation: ReactNode
  deconnexion: ReactNode
}) => (
  <AdministrationInfoCard
    title="Détails de l'utilisateur"
    actions={
      <div>
        {usurpation}
        {!supprime && (
          <Button
            iconId="fr-icon-git-merge-line"
            priority="tertiary"
            size="small"
            linkProps={{
              href: hrefDeLaFusion(fiche.id),
            }}
          >
            Fusionner avec un autre utilisateur
          </Button>
        )}
      </div>
    }
  >
    <AdministrationInlineLabelsValues
      items={[
        { label: 'Id', value: fiche.id },
        { label: 'Prénom', value: renseigne(fiche.prenom) },
        { label: 'Nom de famille', value: renseigne(fiche.nom) },
        {
          label: 'Email',
          value: <AdministrationMailtoLink email={fiche.courriel} />,
        },
        {
          label: 'Téléphone',
          value: telephoneAffiche(fiche),
        },
        { label: 'Rôle sécurité', value: fiche.role },
        {
          label: 'Dispositif',
          value:
            fiche.dispositif === 'ConseillerNumerique' ? (
              <Badge noIcon severity="info">
                Conseiller numérique
              </Badge>
            ) : (
              <Badge noIcon className="fr-text-mention--grey">
                -
              </Badge>
            ),
        },
        { label: 'Siret ProConnect', value: fiche.siret || '-' },
        { label: 'Créé le', value: dateAsDay(fiche.creeLe) },
        {
          label: 'Dernière connexion',
          value: (
            <div className="fr-flex fr-flex-wrap fr-align-items-center fr-flex-gap-2v">
              <p className="fr-mb-0">{aParis(fiche.derniereConnexion)}</p>
              {deconnexion}
            </div>
          ),
        },
        { label: 'Dernière visite', value: aParis(fiche.derniereVisite) },
        {
          label: 'Inscription validée',
          value: inscriptionValidee(inscription(fiche.cycle)),
        },
      ]}
    />
  </AdministrationInfoCard>
)
