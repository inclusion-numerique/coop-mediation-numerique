import Notice from '@codegouvfr/react-dsfr/Notice'

export const ConfirmationDuRetrait = ({
  variant,
  mediateurDisplayName,
  formattedDate,
}: {
  variant: 'mediateur' | 'lieu'
  mediateurDisplayName: string
  formattedDate: string | null
}) => (
  <>
    <p className="fr-mb-4v">
      {variant === 'mediateur' ? (
        <>
          Êtes-vous sûr que {mediateurDisplayName} ne travaille plus dans ce
          lieu ? Il sera notifié par email que vous l'avez retiré de ce lieu
          d’activité.
        </>
      ) : (
        <>
          Êtes-vous sûr de vouloir retirer ce lieu de votre liste de lieux
          d’activité ?
        </>
      )}
    </p>
    {variant === 'mediateur' && (
      <Notice
        className="fr-notice--info fr-notice--flex fr-align-items-center fr-my-4v"
        title={
          <span className="fr-text-default--grey fr-text--regular">
            {formattedDate ? (
              <>
                Date de la dernière activité enregistrée par{' '}
                {mediateurDisplayName} sur ce lieu&nbsp;: {formattedDate}
              </>
            ) : (
              <>
                Aucune activité enregistrée par {mediateurDisplayName} sur ce
                lieu
              </>
            )}
          </span>
        }
      />
    )}
  </>
)
