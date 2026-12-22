import Button from '@codegouvfr/react-dsfr/Button'
import { buttonLoadingClassname } from '@/libraries/ui/utils'

export const RdvCollectifAnnule = ({
  isLoading,
  onAnnuler,
}: {
  isLoading: boolean
  onAnnuler: () => void
}) => (
  <Button
    priority="tertiary no outline"
    onClick={onAnnuler}
    {...buttonLoadingClassname(
      isLoading,
      'saisie-du-statut-rdv__annulation-collective fr-border fr-border-radius--8 fr-p-3w fr-width-full',
    )}
  >
    <span className="fr-flex fr-flex-gap-3v fr-width-full">
      <span className="saisie-du-statut-rdv__icone saisie-du-statut-rdv__icone--non-honore">
        <span className="fr-icon-calendar-close-fill fr-icon--sm" aria-hidden />
      </span>
      <span>
        <span className="fr-display-block fr-mb-0">
          Rendez-vous collectif annulé
        </span>
        <span className="fr-display-block fr-text--xs fr-text-mention--grey fr-mb-0 fr-text--left">
          Le rendez-vous a dû être annulé
        </span>
      </span>
    </span>
  </Button>
)
