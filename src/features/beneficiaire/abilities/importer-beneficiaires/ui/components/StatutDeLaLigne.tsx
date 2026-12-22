import classNames from 'classnames'

export const StatutDeLaLigne = ({ enErreur }: { enErreur: boolean }) => (
  <span
    className={classNames(
      'fr-badge',
      enErreur ? 'fr-badge--error' : 'fr-badge--success',
    )}
    style={{ width: 28 }}
  >
    <span className="fr-sr-only">{enErreur ? 'Erreur' : 'Valide'}</span>
  </span>
)
