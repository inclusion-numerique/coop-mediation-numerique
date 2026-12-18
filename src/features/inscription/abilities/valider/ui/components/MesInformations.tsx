import {
  libelleDuProfil,
  profilDInscription,
} from '@/features/inscription/domain'
import { IconInSquare, InfoLabelValue } from '@/libraries/ui/components'
import type { RecapitulatifPageData } from '../presenters/recapitulatif.presenter'

export const MesInformations = ({
  user,
}: {
  user: RecapitulatifPageData['user']
}) => (
  <>
    <div className="fr-flex fr-align-items-center fr-flex-gap-3v fr-mt-12v">
      <IconInSquare iconId="fr-icon-account-circle-line" size="small" />
      <h2 className="fr-h6 fr-mb-0 fr-text-title--blue-france">
        Mes informations
      </h2>
    </div>
    <div className="fr-width-full fr-border-radius--8 fr-p-6v fr-p-md-8v fr-border fr-mt-6v">
      <InfoLabelValue
        label="Profession"
        value={libelleDuProfil(
          profilDInscription({
            isConseillerNumerique: user.isConseillerNumerique,
            isCoordinateur: user.coordinateur != null,
          }),
        )}
      />
      {Boolean(user.name) && (
        <InfoLabelValue
          labelClassName="fr-mt-4v"
          label="Nom"
          value={user.name}
        />
      )}
      <InfoLabelValue
        labelClassName="fr-mt-4v"
        label="Adresse e-mail"
        value={user.email}
      />
    </div>
  </>
)
