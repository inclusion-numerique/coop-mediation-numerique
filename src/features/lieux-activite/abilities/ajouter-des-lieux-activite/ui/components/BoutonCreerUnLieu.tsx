import Button from '@codegouvfr/react-dsfr/Button'

export const BoutonCreerUnLieu = ({
  isPending,
  onCreer,
}: {
  isPending: boolean
  onCreer: () => void
}) => (
  <Button
    type="button"
    priority="secondary"
    className="fr-width-full fr-justify-content-center fr-mb-0"
    disabled={isPending}
    onClick={onCreer}
  >
    Créer un lieu d’activité
  </Button>
)
