export const NonCommuniqueCount = ({
  count,
  label,
  className,
}: {
  label: string
  count: number
  className?: string
}) => (
  <div className={className}>
    <div className="fr-mt-2v fr-p-4v  fr-border-radius--4 fr-flex fr-justify-content-space-between fr-border-default--grey">
      <p className="fr-text--sm fr-mb-0 fr-text--medium">{label}</p>
      <p className="fr-mb-0">{Math.max(count, 0)}</p>
    </div>
  </div>
)
