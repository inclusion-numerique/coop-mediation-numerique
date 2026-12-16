import { Button } from '@codegouvfr/react-dsfr/Button'
import { ModaleDeSaisie } from '@/features/activites/ui/components/ModaleDeSaisie'

export const CoordinationEmptyState = () => (
  <div className="fr-text--center fr-background-alt--blue-france fr-p-12v fr-mt-6v fr-border-radius--8">
    <p className="fr-h6 fr-text--lg fr-mb-1w">
      Vous n’avez pas encore enregistré d’activité de coordination
    </p>
    <p className="fr-mb-4w">
      Vous pouvez enregistrer votre première activité de coordination en
      cliquant sur ‘Enregistrer une activité’.
    </p>
    <Button
      type="button"
      {...ModaleDeSaisie.buttonProps}
      iconId="fr-icon-add-line"
    >
      Enregistrer une activité
    </Button>
  </div>
)
