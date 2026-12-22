import Badge from '@codegouvfr/react-dsfr/Badge'
import Button from '@codegouvfr/react-dsfr/Button'
import { RDVServicePublicLogo } from '@/libraries/pictograms/services'
import type { DetailDActivite } from '../../presenters/detail-de-l-activite.presenter'

export const RendezVousDeLActivite = ({
  detail,
}: {
  detail: DetailDActivite
}) =>
  detail.rendezVous === null ? null : (
    <>
      <hr className="fr-separator-6v" />
      <div className="fr-flex fr-flex-gap-2v fr-align-items-center">
        <div
          className="fr-background-alt--blue-france fr-p-1-5v fr-border-radius--8 fr-flex"
          aria-hidden
        >
          <RDVServicePublicLogo
            className="fr-display-block"
            width={20}
            height={20}
          />
        </div>
        <p className="fr-text--sm fr-text--medium fr-mb-0 fr-flex-grow-1">
          RDV pris via RDV&nbsp;Service&nbsp;Public
        </p>
        <Badge small severity={detail.rendezVous.severite}>
          {detail.rendezVous.libelle}
        </Badge>
        <Button
          priority="tertiary no outline"
          size="small"
          title="Voir et modifier le RDV sur Rendez-vous Service Public"
          linkProps={{ href: detail.rendezVous.lien, target: '_blank' }}
        >
          Voir<span className="fr-sr-only"> et modifier le rendez-vous</span>
        </Button>
      </div>
    </>
  )
