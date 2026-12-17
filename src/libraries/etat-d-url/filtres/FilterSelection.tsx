import Tag from '@codegouvfr/react-dsfr/Tag'

export const FilterSelection = ({
  options,
  label,
  onRemoveFilter,
}: {
  options: { label: string; value: string }[]
  label: { singular: string; plural: string }
  onRemoveFilter: (option: { label: string; value: string }) => void
}) => (
  <>
    <hr className="fr-separator-1px fr-my-6v fr-mx-n8v" />
    <p className="fr-text--bold fr-mb-0">
      {options.length}&nbsp;
      {options.length > 1 ? label.plural : label.singular}
    </p>
    <ul className="fr-list-group fr-flex fr-flex-wrap fr-flex-gap-1v fr-mt-2v">
      {options.map((option) => (
        <li key={option.value} className="fr-pb-0">
          <Tag
            nativeButtonProps={{
              type: 'button',
              onClick: () => onRemoveFilter(option),
            }}
          >
            <span className="fr-sr-only">Retirer </span>
            {option.label}&nbsp;
            <span className="fr-icon-close-line fr-icon--sm" aria-hidden />
          </Tag>
        </li>
      ))}
    </ul>
  </>
)
