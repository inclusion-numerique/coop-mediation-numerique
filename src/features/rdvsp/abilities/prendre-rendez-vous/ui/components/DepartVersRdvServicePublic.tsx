import Alert from '@codegouvfr/react-dsfr/Alert'
import Button from '@codegouvfr/react-dsfr/Button'

const prendreLeFocus = (bouton: HTMLButtonElement | null) => bouton?.focus()

export const DepartVersRdvServicePublic = ({
  avertissement,
  onContinuer,
}: {
  avertissement: string
  onContinuer: () => void
}) => (
  <div className="fr-width-full">
    <Alert severity="warning" small description={avertissement} />
    <Button
      className="fr-mt-4v"
      size="small"
      iconId="fr-icon-arrow-right-line"
      iconPosition="right"
      type="button"
      ref={prendreLeFocus}
      onClick={onContinuer}
    >
      Continuer vers RDV Service Public
    </Button>
  </div>
)
