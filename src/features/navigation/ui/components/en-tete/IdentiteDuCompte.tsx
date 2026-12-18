export const IdentiteDuCompte = ({
  name,
  email,
}: {
  name: string | null
  email: string
}) => (
  <li>
    <span className="fr-nav__link fr-display-block fr-pt-4v fr-pb-2v">
      {Boolean(name) && (
        <span className="fr-text--medium fr-text--sm fr-display-block">
          {name}
        </span>
      )}
      <span className="fr-text--sm fr-text-default--grey">{email}</span>
    </span>
  </li>
)
