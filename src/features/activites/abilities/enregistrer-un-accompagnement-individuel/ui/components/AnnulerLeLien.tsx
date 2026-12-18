import Button from '@codegouvfr/react-dsfr/Button'

export const AnnulerLeLien = ({ onAnnuler }: { onAnnuler: () => void }) => (
  <Button
    type="button"
    priority="tertiary no outline"
    iconId="fr-icon-close-line"
    iconPosition="right"
    onClick={onAnnuler}
  >
    Annuler
  </Button>
)
