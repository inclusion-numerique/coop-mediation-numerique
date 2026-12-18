import Button from '@codegouvfr/react-dsfr/Button'

export const ActionsSurLaCoordination = ({
  lienDuCra,
  retour,
  onSupprimer,
}: {
  lienDuCra: string
  retour: string
  onSupprimer: () => void
}) => (
  <>
    <hr className="fr-separator-6v" />
    <div className="fr-flex fr-flex-gap-2v">
      <Button
        iconId="fr-icon-edit-line"
        linkProps={{ href: `${lienDuCra}${retour}` }}
        size="small"
      >
        Modifier
      </Button>
      <Button
        linkProps={{ href: `${lienDuCra}/dupliquer${retour}` }}
        priority="secondary"
        size="small"
      >
        <span className="ri-file-copy-line fr-mr-2v" aria-hidden />
        Dupliquer
      </Button>
      <Button
        type="button"
        iconId="fr-icon-delete-bin-line"
        priority="secondary"
        size="small"
        onClick={onSupprimer}
      >
        Supprimer
      </Button>
    </div>
  </>
)
