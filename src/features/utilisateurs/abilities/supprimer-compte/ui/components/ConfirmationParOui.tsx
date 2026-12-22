export const ConfirmationParOui = ({
  id,
  libelle,
  valeur,
  onChange,
}: {
  id: string
  libelle: string
  valeur: string
  onChange: (valeur: string) => void
}) => (
  <>
    <label className="fr-label" htmlFor={id}>
      {libelle}
    </label>
    <input
      id={id}
      type="text"
      value={valeur}
      onChange={(event) => onChange(event.target.value)}
      className="fr-input"
      aria-label="Confirmation de suppression"
    />
  </>
)
