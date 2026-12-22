export const LienDeCreationDuBeneficiaire = ({
  onCreer,
}: {
  onCreer: () => void
}) => (
  <p className="fr-mb-0">
    Ou{' '}
    <button
      type="button"
      className="fr-px-1v fr-link fr-text--medium"
      onClick={onCreer}
    >
      Créer un bénéficiaire
    </button>
  </p>
)
